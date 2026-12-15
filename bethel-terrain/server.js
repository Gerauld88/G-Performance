// BETHEL Terrain — serveur HTTP + API (Node 22+ ; base Turso/libSQL ou fichier SQLite local).
'use strict';
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { db, initialiser, ENLIGNE, DB_PATH, maintenant, nouvelId, hacherMotDePasse, verifierMotDePasse, distanceM } = require('./db');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC = path.join(__dirname, 'public');
const DUREE_SESSION_J = 60;
const NOM_CLIENT_HTTP = 'BethelTerrain/1.0 (application CRM terrain)';

const STATUTS = ['prospect', 'qualifie', 'proposition', 'client', 'perdu'];
const TYPES = ['visite', 'appel', 'email', 'rdv', 'note'];
const RESULTATS = ['interesse', 'a_relancer', 'pas_interesse', 'devis', 'signe', 'injoignable'];

// ───────────────────────── Premier démarrage : compte responsable ─────────────────────────
async function creerCompteInitial() {
  if (await db.get('SELECT 1 FROM utilisateurs LIMIT 1')) return;
  const email = process.env.ADMIN_EMAIL || 'admin@bethel.local';
  const mdp = process.env.ADMIN_MDP || 'changez-moi';
  await db.run(`INSERT INTO utilisateurs (id, nom, email, role, mot_de_passe, cree_le) VALUES (?,?,?,?,?,?)`,
    nouvelId(), 'Responsable commercial', email, 'manager', hacherMotDePasse(mdp), maintenant());
  console.log(`\n  Compte responsable créé : ${email} / ${mdp}  (changez ce mot de passe)\n`);
}

// ───────────────────────── Utilitaires HTTP ─────────────────────────
class ErreurHttp extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const err = (code, msg) => { throw new ErreurHttp(code, msg); };

function envoyerJson(res, code, data) {
  const corps = JSON.stringify(data);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(corps);
}

function lireCorps(req) {
  return new Promise((ok, ko) => {
    let taille = 0; const morceaux = [];
    req.on('data', (c) => {
      taille += c.length;
      if (taille > 2_000_000) { ko(new ErreurHttp(413, 'Requête trop volumineuse')); req.destroy(); return; }
      morceaux.push(c);
    });
    req.on('end', () => {
      if (!morceaux.length) return ok({});
      try { ok(JSON.parse(Buffer.concat(morceaux).toString('utf8'))); }
      catch { ko(new ErreurHttp(400, 'JSON invalide')); }
    });
    req.on('error', ko);
  });
}

/** Nettoie une chaîne optionnelle (longueur bornée, vide → null). */
function txt(v, max = 500) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s ? s.slice(0, max) : null;
}
function nombre(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function dateIso(v) {
  if (!v) return null;
  const d = new Date(v);
  return isNaN(d) ? null : d.toISOString();
}
function dateJour(v) {
  if (!v) return null;
  const m = String(v).match(/^\d{4}-\d{2}-\d{2}/);
  return m ? m[0] : null;
}
function uuidOuNouveau(v) {
  return typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v) ? v.toLowerCase() : nouvelId();
}

// ───────────────────────── Authentification ─────────────────────────
const echecsConnexion = new Map(); // ip → { n, depuis }

async function utilisateurDepuisRequete(req, url) {
  const entete = req.headers.authorization || '';
  const jeton = entete.startsWith('Bearer ') ? entete.slice(7) : url.searchParams.get('jeton');
  if (!jeton) return null;
  const u = (await db.get(`
    SELECT u.id, u.nom, u.email, u.role, u.telephone, u.zone, u.actif, s.expire_le
    FROM sessions s JOIN utilisateurs u ON u.id = s.utilisateur_id WHERE s.jeton = ?`, jeton));
  if (!u || !u.actif || u.expire_le < maintenant()) return null;
  u.jeton = jeton;
  return u;
}
const exigerManager = (u) => { if (u.role !== 'manager') err(403, 'Réservé au responsable'); };

// ───────────────────────── Logique métier ─────────────────────────
const ORDRE_PIPELINE = { prospect: 0, qualifie: 1, proposition: 2, client: 3, perdu: -1 };

/** Fait avancer l'entreprise dans le pipeline selon le résultat d'une activité (jamais en arrière). */
async function avancerPipeline(q, entrepriseId, resultat) {
  const cible = { interesse: 'qualifie', devis: 'proposition', signe: 'client' }[resultat];
  if (!cible || !entrepriseId) return;
  const e = await q.get('SELECT statut FROM entreprises WHERE id = ?', entrepriseId);
  if (!e) return;
  if (e.statut === 'perdu' || ORDRE_PIPELINE[cible] > ORDRE_PIPELINE[e.statut]) {
    await q.run('UPDATE entreprises SET statut = ?, maj_le = ? WHERE id = ?', cible, maintenant(), entrepriseId);
  }
}

/** Ajoute à la fiche entreprise les personnes rencontrées qui n'y figurent pas encore. */
async function synchroniserContacts(q, entrepriseId, personnes) {
  if (!entrepriseId || !Array.isArray(personnes)) return;
  for (const p of personnes) {
    if (!p.nom) continue;
    const existant = await q.get('SELECT * FROM contacts WHERE entreprise_id = ? AND lower(nom) = lower(?)', entrepriseId, p.nom);
    if (existant) {
      await q.run(`UPDATE contacts SET fonction = coalesce(fonction, ?), telephone = coalesce(telephone, ?), email = coalesce(email, ?) WHERE id = ?`,
        p.fonction, p.telephone, p.email, existant.id);
    } else {
      await q.run(`INSERT INTO contacts (id, entreprise_id, nom, fonction, telephone, email, cree_le) VALUES (?,?,?,?,?,?,?)`,
        nouvelId(), entrepriseId, p.nom, p.fonction, p.telephone, p.email, maintenant());
    }
  }
}

function nettoyerPersonnes(liste) {
  if (!Array.isArray(liste)) return [];
  return liste.slice(0, 20).map((p) => ({
    nom: txt(p?.nom, 120), fonction: txt(p?.fonction, 120),
    telephone: txt(p?.telephone, 40), email: txt(p?.email, 160),
  })).filter((p) => p.nom || p.telephone || p.email);
}

async function creerEntreprise(q, donnees, u, coordonneesParDefaut = {}) {
  const id = uuidOuNouveau(donnees.id);
  if (await q.get('SELECT 1 FROM entreprises WHERE id = ?', id)) return id; // déjà synchronisée
  const nom = txt(donnees.nom, 200) || err(400, "Le nom de l'entreprise est obligatoire");
  const statut = STATUTS.includes(donnees.statut) ? donnees.statut : 'prospect';
  const t = maintenant();
  await q.run(`INSERT INTO entreprises (id, nom, secteur, adresse, ville, lat, lng, telephone, email, statut, potentiel, source, responsable_id, notes, cree_par, cree_le, maj_le)
              VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, id, nom, txt(donnees.secteur, 120), txt(donnees.adresse ?? coordonneesParDefaut.adresse, 300),
    txt(donnees.ville ?? coordonneesParDefaut.ville, 120),
    nombre(donnees.lat) ?? coordonneesParDefaut.lat ?? null, nombre(donnees.lng) ?? coordonneesParDefaut.lng ?? null,
    txt(donnees.telephone, 40), txt(donnees.email, 160), statut, nombre(donnees.potentiel),
    txt(donnees.source, 80) || (coordonneesParDefaut.lat ? 'Visite terrain' : null),
    donnees.responsable_id || u.id, txt(donnees.notes, 4000), u.id, t, t);
  return id;
}

const CHAMPS_ACTIVITE = `a.*, e.nom AS entreprise_nom, e.statut AS entreprise_statut, e.ville AS entreprise_ville,
  u.nom AS utilisateur_nom`;
const FROM_ACTIVITE = `FROM activites a LEFT JOIN entreprises e ON e.id = a.entreprise_id JOIN utilisateurs u ON u.id = a.utilisateur_id`;
const formaterActivite = (a) => a && ({ ...a, personnes: JSON.parse(a.personnes || '[]') });

async function enregistrerActivite(corps, u, idImpose) {
  return db.transaction(async (q) => {
    const id = idImpose || uuidOuNouveau(corps.id);
    const existant = (await q.get('SELECT * FROM activites WHERE id = ?', id));
    if (existant && existant.utilisateur_id !== u.id && u.role !== 'manager') err(403, 'Activité d’un autre commercial');
    if (!existant && idImpose) err(404, 'Activité introuvable');

    const lat = nombre(corps.lat), lng = nombre(corps.lng);
    let entrepriseId = corps.entreprise_id ?? existant?.entreprise_id ?? null;
    if (corps.nouvelle_entreprise) {
      entrepriseId = await creerEntreprise(q, corps.nouvelle_entreprise, u, { lat, lng, adresse: corps.adresse, ville: corps.nouvelle_entreprise.ville });
    }
    if (entrepriseId && !(await q.get('SELECT 1 FROM entreprises WHERE id = ?', entrepriseId))) err(400, 'Entreprise inconnue');

    const val = (cle, nettoyer) => (cle in corps ? nettoyer(corps[cle]) : existant ? existant[cle] : null);
    const type = TYPES.includes(corps.type) ? corps.type : existant?.type || err(400, "Type d'activité invalide");
    const resultat = 'resultat' in corps ? (RESULTATS.includes(corps.resultat) ? corps.resultat : null) : existant?.resultat ?? null;
    const statut = ['en_cours', 'terminee'].includes(corps.statut) ? corps.statut : existant?.statut || 'terminee';
    const debut = dateIso(corps.debut) || existant?.debut || maintenant();
    let fin = 'fin' in corps ? dateIso(corps.fin) : existant?.fin ?? null;
    if (statut === 'terminee' && type === 'visite' && !fin) fin = maintenant();
    const personnes = 'personnes' in corps ? nettoyerPersonnes(corps.personnes) : JSON.parse(existant?.personnes || '[]');
    const t = maintenant();

    const ligne = {
      id, type, utilisateur_id: existant?.utilisateur_id || u.id, entreprise_id: entrepriseId,
      debut, fin,
      lat: lat ?? existant?.lat ?? null, lng: lng ?? existant?.lng ?? null,
      precision_m: nombre(corps.precision_m) ?? existant?.precision_m ?? null,
      adresse: val('adresse', (v) => txt(v, 300)),
      personnes: JSON.stringify(personnes),
      objet: val('objet', (v) => txt(v, 300)),
      resultat,
      prochaine_action: val('prochaine_action', (v) => txt(v, 300)),
      date_relance: val('date_relance', dateJour),
      relance_faite: 'relance_faite' in corps ? (corps.relance_faite ? 1 : 0) : existant?.relance_faite ?? 0,
      notes: val('notes', (v) => txt(v, 8000)),
      statut, cree_le: existant?.cree_le || t, maj_le: t,
    };

    // Un commercial ne peut être que dans une seule visite à la fois.
    if (type === 'visite' && statut === 'en_cours') {
      (await q.run(`UPDATE activites SET statut = 'terminee', fin = coalesce(fin, ?), maj_le = ?
                  WHERE utilisateur_id = ? AND statut = 'en_cours' AND id <> ?`, debut, t, ligne.utilisateur_id, id));
    }

    const cols = Object.keys(ligne);
    (await q.run(`INSERT INTO activites (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})
                ON CONFLICT(id) DO UPDATE SET ${cols.filter((c) => c !== 'id').map((c) => `${c} = excluded.${c}`).join(', ')}`, ...cols.map((c) => ligne[c])));

    if (entrepriseId) {
      // La première visite géolocalise l'entreprise : ses coordonnées sont celles du point de visite.
      if (type === 'visite' && ligne.lat != null) {
        (await q.run(`UPDATE entreprises SET lat = coalesce(lat, ?), lng = coalesce(lng, ?), adresse = coalesce(adresse, ?), maj_le = ? WHERE id = ?`, ligne.lat, ligne.lng, ligne.adresse, t, entrepriseId));
      }
      await synchroniserContacts(q, entrepriseId, personnes);
      await avancerPipeline(q, entrepriseId, resultat);
    }
    return formaterActivite((await q.get(`SELECT ${CHAMPS_ACTIVITE} ${FROM_ACTIVITE} WHERE a.id = ?`, id)));
  });
}

// ───────────────────────── Géographie (OpenStreetMap) ─────────────────────────
const cacheGeo = new Map();

async function chercherAutour(lat, lng) {
  const cle = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  if (cacheGeo.has(cle)) return cacheGeo.get(cle);
  const entetes = { 'User-Agent': NOM_CLIENT_HTTP, 'Accept-Language': 'fr' };

  const inverse = fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&lat=${lat}&lon=${lng}`,
    { headers: entetes, signal: AbortSignal.timeout(6000) })
    .then((r) => (r.ok ? r.json() : null)).catch(() => null);

  const requete = `[out:json][timeout:8];nwr(around:150,${lat},${lng})["name"][~"^(shop|office|amenity|craft|healthcare|tourism|industrial|company)$"~"."];out center 25;`;
  const lieux = fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST', headers: { ...entetes, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(requete), signal: AbortSignal.timeout(9000),
  }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

  const [inv, ovp] = await Promise.all([inverse, lieux]);
  const a = inv?.address || {};
  const resultat = {
    adresse: inv ? [a.house_number, a.road, a.suburb || a.neighbourhood || a.quarter].filter(Boolean).join(' ') || inv.display_name?.split(',').slice(0, 3).join(',') : null,
    ville: a.city || a.town || a.village || a.county || null,
    lieu_exact: inv?.name || null,
    lieux: (ovp?.elements || []).map((el) => {
      const la = el.lat ?? el.center?.lat, lo = el.lon ?? el.center?.lon;
      const t = el.tags || {};
      return {
        nom: t.name, lat: la, lng: lo,
        categorie: t.shop || t.office || t.amenity || t.craft || t.healthcare || t.tourism || t.industrial || t.company || null,
        telephone: t.phone || t['contact:phone'] || null,
        distance: la != null ? Math.round(distanceM(lat, lng, la, lo)) : null,
      };
    }).filter((l) => l.nom).sort((x, y) => x.distance - y.distance).slice(0, 15),
    disponible: Boolean(inv || ovp),
  };
  if (resultat.disponible) {
    cacheGeo.set(cle, resultat);
    if (cacheGeo.size > 2000) cacheGeo.delete(cacheGeo.keys().next().value);
  }
  return resultat;
}

async function entreprisesProches(lat, lng, rayon = 400) {
  const d = rayon / 111000; // ≈ degrés
  return (await db.all(`SELECT id, nom, secteur, adresse, ville, statut, lat, lng FROM entreprises
                     WHERE lat BETWEEN ? AND ? AND lng BETWEEN ? AND ?`, lat - d, lat + d, lng - d * 1.2, lng + d * 1.2))
    .map((e) => ({ ...e, distance: Math.round(distanceM(lat, lng, e.lat, e.lng)) }))
    .filter((e) => e.distance <= rayon)
    .sort((x, y) => x.distance - y.distance);
}

// ───────────────────────── CSV (export Excel / Power BI) ─────────────────────────
function csv(lignes, colonnes) {
  const esc = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return '﻿' + [colonnes.map((c) => c[1]).join(';'), ...lignes.map((l) => colonnes.map((c) => esc(l[c[0]])).join(';'))].join('\r\n');
}
function envoyerCsv(res, nom, contenu) {
  res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${nom}"`, 'Cache-Control': 'no-store' });
  res.end(contenu);
}

function bornesPeriode(url) {
  const debut = dateIso(url.searchParams.get('debut')) || new Date(Date.now() - 7 * 864e5).toISOString();
  const fin = dateIso(url.searchParams.get('fin')) || new Date(Date.now() + 864e5).toISOString();
  return { debut, fin };
}

// ───────────────────────── Routes API ─────────────────────────
const routes = [];
const route = (methode, motif, gestionnaire, publique = false) =>
  routes.push({ methode, regex: new RegExp('^' + motif.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), gestionnaire, publique });

route('POST', '/api/connexion', async ({ req, corps }) => {
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
  let e = echecsConnexion.get(ip);
  if (e && Date.now() - e.depuis > 15 * 60e3) e = null;
  if (e && e.n >= 10) err(429, 'Trop de tentatives. Réessayez dans 15 minutes.');
  const u = (await db.get('SELECT * FROM utilisateurs WHERE email = ?', String(corps.email || '').trim()));
  if (!u || !u.actif || !verifierMotDePasse(String(corps.mot_de_passe || ''), u.mot_de_passe)) {
    echecsConnexion.set(ip, { n: (e?.n || 0) + 1, depuis: e?.depuis || Date.now() });
    err(401, 'Email ou mot de passe incorrect');
  }
  echecsConnexion.delete(ip);
  const jeton = crypto.randomBytes(32).toString('hex');
  (await db.run('INSERT INTO sessions (jeton, utilisateur_id, expire_le) VALUES (?,?,?)', jeton, u.id, new Date(Date.now() + DUREE_SESSION_J * 864e5).toISOString()));
  (await db.run('DELETE FROM sessions WHERE expire_le < ?', maintenant()));
  return { jeton, utilisateur: { id: u.id, nom: u.nom, email: u.email, role: u.role, telephone: u.telephone, zone: u.zone } };
}, true);

route('POST', '/api/deconnexion', async ({ u }) => {
  (await db.run('DELETE FROM sessions WHERE jeton = ?', u.jeton));
  return { ok: true };
});

route('GET', '/api/moi', async ({ u }) => ({ id: u.id, nom: u.nom, email: u.email, role: u.role, telephone: u.telephone, zone: u.zone }));

route('PUT', '/api/moi/mot-de-passe', async ({ u, corps }) => {
  const actuel = (await db.get('SELECT mot_de_passe FROM utilisateurs WHERE id = ?', u.id));
  if (!verifierMotDePasse(String(corps.actuel || ''), actuel.mot_de_passe)) err(400, 'Mot de passe actuel incorrect');
  if (String(corps.nouveau || '').length < 8) err(400, 'Le nouveau mot de passe doit faire au moins 8 caractères');
  (await db.run('UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?', hacherMotDePasse(corps.nouveau), u.id));
  return { ok: true };
});

// ── Entreprises
route('GET', '/api/entreprises', async ({ url }) => {
  const q = txt(url.searchParams.get('q'), 100);
  const statut = url.searchParams.get('statut');
  const conditions = [], params = [];
  if (q) { conditions.push('(e.nom LIKE ? OR e.ville LIKE ? OR e.secteur LIKE ? OR e.adresse LIKE ?)'); params.push(...Array(4).fill(`%${q}%`)); }
  if (STATUTS.includes(statut)) { conditions.push('e.statut = ?'); params.push(statut); }
  return (await db.all(`
    SELECT e.*, r.nom AS responsable_nom,
      (SELECT max(debut) FROM activites WHERE entreprise_id = e.id) AS derniere_activite,
      (SELECT count(*) FROM activites WHERE entreprise_id = e.id) AS nb_activites
    FROM entreprises e LEFT JOIN utilisateurs r ON r.id = e.responsable_id
    ${conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''}
    ORDER BY coalesce(derniere_activite, e.maj_le) DESC LIMIT 1000`, ...params));
});

route('GET', '/api/entreprises/:id', async ({ p }) => {
  const e = (await db.get(`SELECT e.*, r.nom AS responsable_nom FROM entreprises e LEFT JOIN utilisateurs r ON r.id = e.responsable_id WHERE e.id = ?`, p.id))
    || err(404, 'Entreprise introuvable');
  e.contacts = (await db.all('SELECT * FROM contacts WHERE entreprise_id = ? ORDER BY nom', p.id));
  e.activites = (await db.all(`SELECT ${CHAMPS_ACTIVITE} ${FROM_ACTIVITE} WHERE a.entreprise_id = ? ORDER BY a.debut DESC LIMIT 200`, p.id)).map(formaterActivite);
  return e;
});

route('POST', '/api/entreprises', async ({ u, corps }) => {
  const id = await creerEntreprise(db, corps, u);
  return (await db.get('SELECT * FROM entreprises WHERE id = ?', id));
});

route('PUT', '/api/entreprises/:id', async ({ p, corps }) => {
  const e = (await db.get('SELECT * FROM entreprises WHERE id = ?', p.id)) || err(404, 'Entreprise introuvable');
  const champsTexte = { nom: 200, secteur: 120, adresse: 300, ville: 120, telephone: 40, email: 160, source: 80, notes: 4000 };
  const maj = {};
  for (const [c, max] of Object.entries(champsTexte)) if (c in corps) maj[c] = txt(corps[c], max);
  for (const c of ['lat', 'lng', 'potentiel']) if (c in corps) maj[c] = nombre(corps[c]);
  if ('statut' in corps && STATUTS.includes(corps.statut)) maj.statut = corps.statut;
  if ('responsable_id' in corps) maj.responsable_id = corps.responsable_id || null;
  if ('nom' in maj && !maj.nom) err(400, 'Le nom est obligatoire');
  maj.maj_le = maintenant();
  (await db.run(`UPDATE entreprises SET ${Object.keys(maj).map((c) => `${c} = ?`).join(', ')} WHERE id = ?`, ...Object.values(maj), e.id));
  return (await db.get('SELECT * FROM entreprises WHERE id = ?', e.id));
});

route('DELETE', '/api/entreprises/:id', async ({ u, p }) => {
  exigerManager(u);
  // Suppression explicite des éléments liés (ne dépend pas des clés étrangères de la base).
  await db.lot([
    ['UPDATE activites SET entreprise_id = NULL WHERE entreprise_id = ?', p.id],
    ['DELETE FROM contacts WHERE entreprise_id = ?', p.id],
    ['DELETE FROM entreprises WHERE id = ?', p.id],
  ]);
  return { ok: true };
});

// ── Contacts
route('POST', '/api/contacts', async ({ corps }) => {
  if (!(await db.get('SELECT 1 FROM entreprises WHERE id = ?', corps.entreprise_id))) err(400, 'Entreprise inconnue');
  const id = uuidOuNouveau(corps.id);
  (await db.run(`INSERT INTO contacts (id, entreprise_id, nom, fonction, telephone, email, notes, cree_le) VALUES (?,?,?,?,?,?,?,?)
              ON CONFLICT(id) DO NOTHING`, id, corps.entreprise_id, txt(corps.nom, 120) || err(400, 'Nom obligatoire'), txt(corps.fonction, 120),
      txt(corps.telephone, 40), txt(corps.email, 160), txt(corps.notes, 2000), maintenant()));
  return (await db.get('SELECT * FROM contacts WHERE id = ?', id));
});
route('PUT', '/api/contacts/:id', async ({ p, corps }) => {
  const c = (await db.get('SELECT * FROM contacts WHERE id = ?', p.id)) || err(404, 'Contact introuvable');
  (await db.run('UPDATE contacts SET nom = ?, fonction = ?, telephone = ?, email = ?, notes = ? WHERE id = ?', txt(corps.nom ?? c.nom, 120) || err(400, 'Nom obligatoire'), txt(corps.fonction ?? c.fonction, 120), txt(corps.telephone ?? c.telephone, 40),
      txt(corps.email ?? c.email, 160), txt(corps.notes ?? c.notes, 2000), c.id));
  return (await db.get('SELECT * FROM contacts WHERE id = ?', c.id));
});
route('DELETE', '/api/contacts/:id', async ({ p }) => {
  (await db.run('DELETE FROM contacts WHERE id = ?', p.id));
  return { ok: true };
});

// ── Géolocalisation : ce qui se trouve autour du commercial
route('GET', '/api/autour', async ({ url }) => {
  const lat = nombre(url.searchParams.get('lat')), lng = nombre(url.searchParams.get('lng'));
  if (lat === null || lng === null || Math.abs(lat) > 90 || Math.abs(lng) > 180) err(400, 'Coordonnées invalides');
  const crm = await entreprisesProches(lat, lng);
  const osm = url.searchParams.get('osm') === '0' ? { lieux: [], disponible: false } : await chercherAutour(lat, lng);
  // Retire des suggestions OSM les lieux déjà présents dans le CRM.
  const nomsCrm = new Set(crm.map((e) => e.nom.toLowerCase()));
  osm.lieux = (osm.lieux || []).filter((l) => !nomsCrm.has(l.nom.toLowerCase()));
  return { crm, ...osm };
});

// ── Activités (visites, appels, e-mails, RDV, notes)
route('GET', '/api/activites', async ({ u, url }) => {
  const { debut, fin } = bornesPeriode(url);
  const cond = ['a.debut >= ?', 'a.debut < ?'], params = [debut, fin];
  const uid = u.role === 'manager' ? url.searchParams.get('utilisateur_id') : u.id;
  if (uid) { cond.push('a.utilisateur_id = ?'); params.push(uid); }
  const type = url.searchParams.get('type');
  if (TYPES.includes(type)) { cond.push('a.type = ?'); params.push(type); }
  return (await db.all(`SELECT ${CHAMPS_ACTIVITE} ${FROM_ACTIVITE} WHERE ${cond.join(' AND ')} ORDER BY a.debut DESC LIMIT 3000`, ...params)).map(formaterActivite);
});

route('GET', '/api/activites/en-cours', async ({ u }) =>
  formaterActivite((await db.get(`SELECT ${CHAMPS_ACTIVITE} ${FROM_ACTIVITE} WHERE a.utilisateur_id = ? AND a.statut = 'en_cours' ORDER BY a.debut DESC LIMIT 1`, u.id))) || null);

route('GET', '/api/activites/:id', async ({ p }) =>
  formaterActivite((await db.get(`SELECT ${CHAMPS_ACTIVITE} ${FROM_ACTIVITE} WHERE a.id = ?`, p.id))) || err(404, 'Activité introuvable'));

route('POST', '/api/activites', async ({ u, corps }) => enregistrerActivite(corps, u));
route('PUT', '/api/activites/:id', async ({ u, p, corps }) => enregistrerActivite(corps, u, p.id));
route('DELETE', '/api/activites/:id', async ({ u, p }) => {
  const a = (await db.get('SELECT * FROM activites WHERE id = ?', p.id)) || err(404, 'Activité introuvable');
  if (a.utilisateur_id !== u.id && u.role !== 'manager') err(403, 'Activité d’un autre commercial');
  (await db.run('DELETE FROM activites WHERE id = ?', p.id));
  return { ok: true };
});

route('GET', '/api/relances', async ({ u }) => {
  const cond = u.role === 'manager' ? '' : 'AND a.utilisateur_id = ?';
  return (await db.all(`SELECT ${CHAMPS_ACTIVITE} ${FROM_ACTIVITE}
    WHERE a.date_relance IS NOT NULL AND a.relance_faite = 0 ${cond} ORDER BY a.date_relance ASC LIMIT 500`, ...(u.role === 'manager' ? [] : [u.id]))).map(formaterActivite);
});

// ── Tableau de bord du responsable
route('GET', '/api/tableau-de-bord', async ({ u, url }) => {
  exigerManager(u);
  const { debut, fin } = bornesPeriode(url);
  const aujourdhui = dateJour(url.searchParams.get('aujourdhui')) || maintenant().slice(0, 10);
  const il_y_a_12h = new Date(Date.now() - 12 * 3600e3).toISOString();

  // Filtre optionnel sur un commercial.
  const uid = url.searchParams.get('utilisateur_id') || null;
  const fu = ' AND (?1 IS NULL OR utilisateur_id = ?1)';
  const compterA = async (cond) => (await db.get(`SELECT count(*) n FROM activites WHERE ${cond} AND debut >= ?2 AND debut < ?3${fu}`, uid, debut, fin)).n;
  const kpis = {
    visites: await compterA(`type='visite'`),
    appels: await compterA(`type IN ('appel','email')`),
    rdv: await compterA(`type='rdv'`),
    nouvelles_entreprises: (await db.get(`SELECT count(*) n FROM entreprises WHERE cree_le >= ?2 AND cree_le < ?3 AND (?1 IS NULL OR cree_par = ?1)`, uid, debut, fin)).n,
    signatures: await compterA(`resultat='signe'`),
    devis: await compterA(`resultat='devis'`),
    relances_en_retard: (await db.get(`SELECT count(*) n FROM activites WHERE date_relance < ?2 AND relance_faite = 0${fu}`, uid, aujourdhui)).n,
    sur_le_terrain: (await db.get(`SELECT count(DISTINCT utilisateur_id) n FROM activites WHERE statut='en_cours' AND debut >= ?2${fu}`, uid, il_y_a_12h)).n,
    duree_moyenne_visite_min: (await db.get(`SELECT round(avg((julianday(fin) - julianday(debut)) * 1440)) n FROM activites
      WHERE type='visite' AND fin IS NOT NULL AND debut >= ?2 AND debut < ?3 AND (julianday(fin) - julianday(debut)) * 1440 BETWEEN 1 AND 480${fu}`, uid, debut, fin)).n,
  };

  const equipe = await Promise.all((await db.all(`SELECT id, nom, telephone, zone FROM utilisateurs WHERE role = 'commercial' AND actif = 1 ORDER BY nom`)).map(async (c) => {
    const st = (await db.get(`SELECT
        sum(type='visite') visites, sum(type IN ('appel','email')) appels, sum(type='rdv') rdv,
        sum(resultat='signe') signatures, sum(resultat='devis') devis, count(DISTINCT entreprise_id) entreprises
      FROM activites WHERE utilisateur_id = ? AND debut >= ? AND debut < ?`, c.id, debut, fin));
    const en_cours = (await db.get(`SELECT a.id, a.debut, a.lat, a.lng, a.adresse, e.nom entreprise_nom, a.entreprise_id
      FROM activites a LEFT JOIN entreprises e ON e.id = a.entreprise_id
      WHERE a.utilisateur_id = ? AND a.statut = 'en_cours' AND a.debut >= ? ORDER BY a.debut DESC LIMIT 1`, c.id, il_y_a_12h)) || null;
    const derniere = (await db.get(`SELECT a.id, a.type, a.debut, a.fin, a.lat, a.lng, a.adresse, e.nom entreprise_nom
      FROM activites a LEFT JOIN entreprises e ON e.id = a.entreprise_id
      WHERE a.utilisateur_id = ? AND a.lat IS NOT NULL ORDER BY a.debut DESC LIMIT 1`, c.id)) || null;
    const derniere_activite = (await db.get(`SELECT max(maj_le) d FROM activites WHERE utilisateur_id = ?`, c.id)).d;
    return { ...c, stats: Object.fromEntries(Object.entries(st).map(([k, v]) => [k, v || 0])), en_cours, derniere_position: derniere, derniere_activite };
  }));

  const pipeline = Object.fromEntries(STATUTS.map((s) => [s, 0]));
  for (const r of (await db.all('SELECT statut, count(*) n, sum(coalesce(potentiel,0)) p FROM entreprises GROUP BY statut'))) pipeline[r.statut] = r.n;
  const potentiel = Object.fromEntries((await db.all('SELECT statut, sum(coalesce(potentiel,0)) p FROM entreprises GROUP BY statut')).map((r) => [r.statut, r.p]));

  const resultats = Object.fromEntries((await db.all(`SELECT coalesce(resultat,'non_renseigne') r, count(*) n FROM activites WHERE debut >= ?2 AND debut < ?3${fu} GROUP BY r`, uid, debut, fin)).map((x) => [x.r, x.n]));

  const villes = (await db.all(`SELECT coalesce(e.ville,'Non renseignée') ville, count(*) n FROM activites a JOIN entreprises e ON e.id = a.entreprise_id
    WHERE a.type='visite' AND a.debut >= ?2 AND a.debut < ?3 AND (?1 IS NULL OR a.utilisateur_id = ?1) GROUP BY ville ORDER BY n DESC LIMIT 8`, uid, debut, fin));

  return { periode: { debut, fin }, kpis, equipe, pipeline, potentiel, resultats, villes };
});

// ── Équipe (gestion des comptes)
route('GET', '/api/utilisateurs', async ({ u }) => {
  exigerManager(u);
  return (await db.all('SELECT id, nom, email, telephone, role, zone, actif, cree_le FROM utilisateurs ORDER BY role DESC, nom'));
});
route('POST', '/api/utilisateurs', async ({ u, corps }) => {
  exigerManager(u);
  const email = txt(corps.email, 160) || err(400, 'Email obligatoire');
  if ((await db.get('SELECT 1 FROM utilisateurs WHERE email = ?', email))) err(409, 'Cet email est déjà utilisé');
  const mdp = String(corps.mot_de_passe || '');
  if (mdp.length < 8) err(400, 'Mot de passe : 8 caractères minimum');
  const id = nouvelId();
  (await db.run(`INSERT INTO utilisateurs (id, nom, email, telephone, role, zone, mot_de_passe, cree_le) VALUES (?,?,?,?,?,?,?,?)`, id, txt(corps.nom, 120) || err(400, 'Nom obligatoire'), email, txt(corps.telephone, 40),
      corps.role === 'manager' ? 'manager' : 'commercial', txt(corps.zone, 120), hacherMotDePasse(mdp), maintenant()));
  return (await db.get('SELECT id, nom, email, telephone, role, zone, actif FROM utilisateurs WHERE id = ?', id));
});
route('PUT', '/api/utilisateurs/:id', async ({ u, p, corps }) => {
  exigerManager(u);
  const c = (await db.get('SELECT * FROM utilisateurs WHERE id = ?', p.id)) || err(404, 'Utilisateur introuvable');
  if (c.id === u.id && (corps.actif === false || corps.role === 'commercial')) err(400, 'Vous ne pouvez pas désactiver ou rétrograder votre propre compte');
  (await db.run('UPDATE utilisateurs SET nom = ?, telephone = ?, zone = ?, role = ?, actif = ? WHERE id = ?', txt(corps.nom ?? c.nom, 120), txt(corps.telephone ?? c.telephone, 40), txt(corps.zone ?? c.zone, 120),
    ['manager', 'commercial'].includes(corps.role) ? corps.role : c.role, 'actif' in corps ? (corps.actif ? 1 : 0) : c.actif, c.id));
  if (corps.mot_de_passe) {
    if (String(corps.mot_de_passe).length < 8) err(400, 'Mot de passe : 8 caractères minimum');
    (await db.run('UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?', hacherMotDePasse(corps.mot_de_passe), c.id));
  }
  if (corps.actif === false || corps.mot_de_passe) (await db.run('DELETE FROM sessions WHERE utilisateur_id = ?', c.id));
  return (await db.get('SELECT id, nom, email, telephone, role, zone, actif FROM utilisateurs WHERE id = ?', c.id));
});

// ── Exports CSV (Excel, Power BI)
const LIBELLE_RESULTAT = { interesse: 'Intéressé', a_relancer: 'À relancer', pas_interesse: 'Pas intéressé', devis: 'Devis demandé', signe: 'Signé', injoignable: 'Injoignable' };
route('GET', '/api/export/activites.csv', async ({ u, url, res }) => {
  exigerManager(u);
  const { debut, fin } = bornesPeriode(url);
  const lignes = (await db.all(`SELECT ${CHAMPS_ACTIVITE} ${FROM_ACTIVITE} WHERE a.debut >= ? AND a.debut < ? ORDER BY a.debut`, debut, fin)).map((a) => ({
    ...a,
    duree_min: a.fin ? Math.round((new Date(a.fin) - new Date(a.debut)) / 60000) : '',
    personnes_txt: JSON.parse(a.personnes).map((p) => [p.nom, p.fonction].filter(Boolean).join(' – ')).join(' | '),
    resultat_txt: LIBELLE_RESULTAT[a.resultat] || '',
  }));
  envoyerCsv(res, `activites_${debut.slice(0, 10)}_${fin.slice(0, 10)}.csv`, csv(lignes, [
    ['id', 'ID'], ['debut', 'Début'], ['fin', 'Fin'], ['duree_min', 'Durée (min)'], ['type', 'Type'], ['utilisateur_nom', 'Commercial'],
    ['entreprise_nom', 'Entreprise'], ['entreprise_ville', 'Ville'], ['entreprise_statut', 'Statut entreprise'], ['adresse', 'Adresse'],
    ['lat', 'Latitude'], ['lng', 'Longitude'], ['precision_m', 'Précision GPS (m)'], ['personnes_txt', 'Personnes rencontrées'],
    ['objet', 'Objet'], ['resultat_txt', 'Résultat'], ['prochaine_action', 'Prochaine action'], ['date_relance', 'Date de relance'], ['notes', 'Notes'],
  ]));
});
route('GET', '/api/export/entreprises.csv', async ({ u, res }) => {
  exigerManager(u);
  const lignes = (await db.all(`SELECT e.*, r.nom responsable_nom, (SELECT count(*) FROM activites WHERE entreprise_id = e.id) nb_activites,
    (SELECT max(debut) FROM activites WHERE entreprise_id = e.id) derniere_activite,
    (SELECT group_concat(nom || coalesce(' (' || fonction || ')', '') || coalesce(' ' || telephone, ''), ' | ') FROM contacts WHERE entreprise_id = e.id) contacts_txt
    FROM entreprises e LEFT JOIN utilisateurs r ON r.id = e.responsable_id ORDER BY e.nom`));
  envoyerCsv(res, 'entreprises.csv', csv(lignes, [
    ['id', 'ID'], ['nom', 'Entreprise'], ['secteur', 'Secteur'], ['statut', 'Statut'], ['potentiel', 'Potentiel (FCFA)'], ['adresse', 'Adresse'],
    ['ville', 'Ville'], ['lat', 'Latitude'], ['lng', 'Longitude'], ['telephone', 'Téléphone'], ['email', 'Email'], ['responsable_nom', 'Responsable'],
    ['source', 'Source'], ['contacts_txt', 'Contacts'], ['nb_activites', 'Nb activités'], ['derniere_activite', 'Dernière activité'], ['cree_le', 'Créée le'],
  ]));
});

// ───────────────────────── Fichiers statiques ─────────────────────────
const TYPES_MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.jpg': 'image/jpeg',
};
function servirFichier(req, res, url) {
  let chemin = decodeURIComponent(url.pathname);
  if (chemin === '/app') chemin = '/app/';
  if (chemin === '/dashboard') chemin = '/dashboard/';
  if (chemin.endsWith('/')) chemin += 'index.html';
  const complet = path.normalize(path.join(PUBLIC, chemin));
  if (!complet.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(complet, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Page introuvable'); }
    const ext = path.extname(complet);
    const entetes = { 'Content-Type': TYPES_MIME[ext] || 'application/octet-stream', 'Content-Length': st.size,
      'Cache-Control': ext === '.png' ? 'public, max-age=604800' : 'no-cache', 'X-Content-Type-Options': 'nosniff' };
    if (path.basename(complet) === 'sw.js') entetes['Service-Worker-Allowed'] = '/app/';
    res.writeHead(200, entetes);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(complet).pipe(res);
  });
}

// ───────────────────────── Serveur ─────────────────────────
const serveur = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
    return servirFichier(req, res, url);
  }
  try {
    let trouvee = null, p = null, methodeOk = false;
    for (const r of routes) {
      const m = url.pathname.match(r.regex);
      if (!m) continue;
      if (r.methode !== req.method) { methodeOk = true; continue; }
      trouvee = r; p = Object.fromEntries(Object.entries(m.groups || {}).map(([k, v]) => [k, decodeURIComponent(v)])); break;
    }
    if (!trouvee) err(methodeOk ? 405 : 404, 'Route inconnue');
    const u = await utilisateurDepuisRequete(req, url);
    if (!trouvee.publique && !u) err(401, 'Session expirée, reconnectez-vous');
    const corps = ['POST', 'PUT'].includes(req.method) ? await lireCorps(req) : {};
    const resultat = await trouvee.gestionnaire({ req, res, url, u, p, corps });
    if (!res.headersSent) envoyerJson(res, 200, resultat);
  } catch (e) {
    if (!(e instanceof ErreurHttp)) console.error(e);
    if (!res.headersSent) envoyerJson(res, e.code || 500, { erreur: e instanceof ErreurHttp ? e.message : 'Erreur interne du serveur' });
  }
});

async function demarrer() {
  await initialiser();
  await creerCompteInitial();
  serveur.listen(PORT, () => {
    console.log(`BETHEL Terrain démarré sur http://localhost:${PORT}  (base : ${ENLIGNE ? 'Turso, en ligne' : DB_PATH})`);
    console.log(`  • Application commerciaux : http://localhost:${PORT}/app/`);
    console.log(`  • Tableau de bord         : http://localhost:${PORT}/dashboard/`);
  });
}
demarrer().catch((e) => {
  console.error('Impossible de démarrer (base de données inaccessible ?) :', e.message);
  process.exit(1);
});
