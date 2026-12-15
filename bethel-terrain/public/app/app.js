// BETHEL Terrain — application mobile des commerciaux.
'use strict';
const moi = API.exiger();
const $vue = document.getElementById('vue');
const e = U.esc;

const ICONES = {
  visite: '<path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  appel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  rdv: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  note: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  itineraire: '<path d="m3 11 18-8-8 18-2-8z"/>',
  modifier: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  retour: '<path d="m15 18-6-6 6-6"/>',
  verifier: '<path d="m5 12 5 5L20 7"/>',
  entreprise: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18"/>',
  cible: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
};
const ic = (n, cls = 'icn') => `<svg class="${cls}" viewBox="0 0 24 24">${ICONES[n] || ''}</svg>`;
const OBJETS = ['Présentation de nos offres', 'Formation (inscription)', 'Suivi client', 'Prise de besoin', 'Remise de devis', 'Recouvrement', 'Partenariat'];

// ───────────── Brouillons locaux (visites créées hors ligne) ─────────────
const Brouillons = {
  tous() { try { return JSON.parse(localStorage.getItem('bt_brouillons') || '{}'); } catch { return {}; } },
  get(id) { return this.tous()[id] || null; },
  set(a) { const t = this.tous(); t[a.id] = { ...t[a.id], ...a }; localStorage.setItem('bt_brouillons', JSON.stringify(t)); },
  suppr(id) { const t = this.tous(); delete t[id]; localStorage.setItem('bt_brouillons', JSON.stringify(t)); },
};

// ───────────── Synchronisation ─────────────
const $synchro = document.getElementById('synchro');
function majSynchro(n = API.fileAttente().length) {
  $synchro.className = 'synchro' + (!navigator.onLine ? ' hors-ligne' : n ? ' attente' : '');
  $synchro.textContent = !navigator.onLine ? 'Hors ligne' : n ? `${n} en attente` : 'Synchronisé';
}
API.surFile(majSynchro);
addEventListener('online', () => majSynchro());
addEventListener('offline', () => majSynchro());
$synchro.addEventListener('click', async () => { await API.synchroniser(); U.toast(API.fileAttente().length ? 'Toujours hors ligne : les données seront envoyées dès le retour du réseau' : 'Tout est synchronisé', 'info'); });

// ───────────── GPS ─────────────
/** Suit la position quelques secondes et garde la plus précise. */
function localiser(surProgres) {
  return new Promise((ok, ko) => {
    if (!('geolocation' in navigator)) return ko(new Error("Ce téléphone ne permet pas la géolocalisation."));
    let meilleure = null, fini = false;
    const terminer = () => {
      if (fini) return; fini = true; navigator.geolocation.clearWatch(id); clearTimeout(minuteur);
      meilleure ? ok(meilleure) : ko(new Error('Position introuvable. Activez la localisation (GPS) puis réessayez.'));
    };
    const id = navigator.geolocation.watchPosition((p) => {
      const pos = { lat: p.coords.latitude, lng: p.coords.longitude, precision: Math.round(p.coords.accuracy) };
      if (!meilleure || pos.precision < meilleure.precision) { meilleure = pos; surProgres?.(pos); }
      if (pos.precision <= 25) terminer();
    }, (err) => {
      if (err.code === 1) { fini = true; navigator.geolocation.clearWatch(id); clearTimeout(minuteur);
        return ko(new Error("L'accès à la localisation est refusé. Autorisez-le dans les réglages du navigateur pour ce site.")); }
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    const minuteur = setTimeout(terminer, 12000);
  });
}

function miniCarte(conteneur, lat, lng, precision, autres = []) {
  if (!window.L) { conteneur.innerHTML = `<div class="vide">Carte indisponible hors ligne<br>${lat.toFixed(5)}, ${lng.toFixed(5)}</div>`; return; }
  const carte = L.map(conteneur, { zoomControl: false, attributionControl: false }).setView([lat, lng], 17);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(carte);
  L.circle([lat, lng], { radius: precision || 20, color: '#CC6600', weight: 1, fillOpacity: .12 }).addTo(carte);
  L.circleMarker([lat, lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#CC6600', fillOpacity: 1 }).addTo(carte);
  for (const a of autres) L.circleMarker([a.lat, a.lng], { radius: 5, color: '#2A7B22', fillOpacity: .9 }).addTo(carte);
  return carte;
}

// ───────────── Routeur ─────────────
const routes = [
  [/^#?\/?$/, accueil, 'accueil'],
  [/^#\/visite$/, nouvelleVisite, 'visite'],
  [/^#\/activite\/nouvelle$/, () => ficheActivite(null), 'accueil'],
  [/^#\/activite\/([\w-]+)$/, (m) => ficheActivite(m[1]), 'accueil'],
  [/^#\/entreprises$/, listeEntreprises, 'entreprises'],
  [/^#\/entreprise\/nouvelle$/, () => formEntreprise(null), 'entreprises'],
  [/^#\/entreprise\/([\w-]+)\/modifier$/, (m) => formEntreprise(m[1]), 'entreprises'],
  [/^#\/entreprise\/([\w-]+)$/, (m) => ficheEntreprise(m[1]), 'entreprises'],
  [/^#\/relances$/, relances, 'relances'],
  [/^#\/profil$/, profil, 'profil'],
];
const params = () => new URLSearchParams(location.hash.split('?')[1] || '');
let nettoyage = [];
async function router() {
  nettoyage.forEach((f) => f()); nettoyage = [];
  const h = location.hash.split('?')[0];
  const [re, fn, nav] = routes.find(([r]) => r.test(h)) || routes[0];
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('actif', a.dataset.nav === nav));
  scrollTo(0, 0);
  try { await fn(h.match(re) || []); }
  catch (err) { console.error(err); $vue.innerHTML = `<div class="carte vide">${e(err.message)}<br><br><a href="#/">Retour à l'accueil</a></div>`; }
}
addEventListener('hashchange', router);
const titre = (t) => { document.getElementById('titre').textContent = t; };
const chargement = () => { $vue.innerHTML = '<div class="vide"><span class="chargement"></span></div>'; };

// ───────────── Accueil ─────────────
async function accueil() {
  titre('BETHEL Terrain');
  chargement();
  const debut = U.debutJour(), fin = new Date(+debut + 864e5);
  const [enCours, duJour, aRelancer] = await Promise.all([
    API.lire('/api/activites/en-cours').catch(() => null),
    API.lire(`/api/activites?debut=${debut.toISOString()}&fin=${fin.toISOString()}`).catch(() => []),
    API.lire('/api/relances').catch(() => []),
  ]);
  const visiteLocale = Object.values(Brouillons.tous()).find((b) => b.statut === 'en_cours');
  const visite = (enCours && enCours.id ? enCours : null) || visiteLocale || null;
  const jour = U.jourLocal();
  const urgentes = (Array.isArray(aRelancer) ? aRelancer : []).filter((r) => r.date_relance <= jour);
  majBadgeRelances(urgentes.length);
  const liste = Array.isArray(duJour) ? duJour : [];
  const prenom = (moi.nom || '').split(' ')[0];

  $vue.innerHTML = `
    <div><h1>Bonjour ${e(prenom)} 👋</h1><p class="discret" style="margin:4px 0 0">${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
    ${visite ? `
      <div class="carte visite-en-cours">
        <div class="ligne-entre"><span class="badge en-direct">Visite en cours</span><span class="chrono" id="chrono">${U.duree(visite.debut)}</span></div>
        <h2 style="margin:10px 0 2px">${e(visite.entreprise_nom || visite.nouvelle_entreprise?.nom || 'Entreprise')}</h2>
        <div class="petit discret">Arrivée à ${U.heure(visite.debut)}${visite.adresse ? ' · ' + e(visite.adresse) : ''}</div>
        <a class="btn btn-vert btn-plein" style="margin-top:12px" href="#/activite/${visite.id}">${ic('note')} Compléter la fiche de visite</a>
      </div>` : `
      <a class="cta-visite" href="#/visite">
        <span class="rond">${ic('visite', '')}</span>
        <span><strong>Je suis chez un client</strong><small>Démarrer une visite : position et fiche remplies automatiquement</small></span>
      </a>`}
    <div class="stats">
      <div class="stat"><b>${liste.filter((a) => a.type === 'visite').length}</b><span>Visites</span></div>
      <div class="stat"><b>${liste.filter((a) => a.type === 'appel' || a.type === 'email').length}</b><span>Appels / mails</span></div>
      <div class="stat"><b>${urgentes.length}</b><span>Relances dues</span></div>
    </div>
    <div class="actions-rapides">
      <a class="btn" href="#/activite/nouvelle?type=appel">${ic('appel')}Appel</a>
      <a class="btn" href="#/activite/nouvelle?type=email">${ic('email')}E-mail</a>
      <a class="btn" href="#/activite/nouvelle?type=rdv">${ic('rdv')}RDV</a>
      <a class="btn" href="#/entreprise/nouvelle">${ic('entreprise')}Prospect</a>
    </div>
    ${urgentes.length ? `<section class="carte"><div class="carte-titre"><h3>Relances à faire</h3><a href="#/relances" class="petit">Tout voir</a></div>
      <ul class="liste">${urgentes.slice(0, 4).map(ligneRelance).join('')}</ul></section>` : ''}
    <section class="carte"><div class="carte-titre"><h3>Mon activité du jour</h3></div>
      ${liste.length ? `<ul class="liste fil">${liste.map(ligneActivite).join('')}</ul>` : '<div class="vide">Aucune activité aujourd’hui pour l’instant.</div>'}
    </section>`;
  if (visite) {
    const t = setInterval(() => { const c = document.getElementById('chrono'); if (c) c.textContent = U.duree(visite.debut); }, 30000);
    nettoyage.push(() => clearInterval(t));
  }
}

function ligneActivite(a) {
  return `<li><a class="element" href="#/activite/${a.id}">
    <span class="icone-rond">${ic(a.type)}</span>
    <span class="corps"><span class="titre">${e(a.entreprise_nom || 'Sans entreprise')}</span>
      <span class="petit discret">${U.TYPES_COURTS[a.type]} · ${U.heure(a.debut)}${a.fin && a.type === 'visite' ? ' – ' + U.heure(a.fin) : ''}${a.objet ? ' · ' + e(a.objet) : ''}</span></span>
    ${a.statut === 'en_cours' ? '<span class="badge en-direct">En cours</span>' : a.resultat ? `<span class="badge rs-${a.resultat}">${U.RESULTATS[a.resultat]}</span>` : ''}
  </a></li>`;
}
function ligneRelance(r) {
  const retard = r.date_relance < U.jourLocal();
  return `<li><div class="element">
    <span class="icone-rond">${ic('rdv')}</span>
    <a class="corps" href="#/entreprise/${r.entreprise_id}" style="color:inherit;text-decoration:none"><span class="titre">${e(r.entreprise_nom || '—')}</span>
      <span class="petit discret">${e(r.prochaine_action || 'Relancer')}</span></a>
    <span style="display:grid;gap:6px;justify-items:end"><span class="badge ${retard ? 'retard' : 'rs-a_relancer'}">${U.date(r.date_relance + 'T12:00')}</span>
      <button class="btn btn-petit" data-fait="${r.id}">${ic('verifier')} Fait</button></span>
  </div></li>`;
}
function majBadgeRelances(n) { const b = document.getElementById('nb-relances'); b.textContent = n; b.classList.toggle('cache', !n); }

document.addEventListener('click', async (ev) => {
  const b = ev.target.closest('[data-fait]');
  if (!b) return;
  b.disabled = true;
  await API.ecrire('PUT', `/api/activites/${b.dataset.fait}`, { relance_faite: true });
  b.closest('li').remove();
  U.toast('Relance marquée comme faite', 'ok');
});

// ───────────── Démarrer une visite (check-in géolocalisé) ─────────────
async function nouvelleVisite() {
  titre('Nouvelle visite');
  const entrepriseImposee = params().get('entreprise');
  $vue.innerHTML = `
    <div class="carte pile">
      <div class="gps-etat" id="gps"><span class="pastille"></span><span id="gps-txt">Recherche de votre position…</span><span class="chargement" style="margin-left:auto"></span></div>
      <div id="carte" class="mini-carte"></div>
    </div>
    <div id="choix"></div>`;
  let pos;
  try {
    pos = await localiser((p) => { document.getElementById('gps-txt').textContent = `Position trouvée (précision ± ${p.precision} m), affinage…`; });
  } catch (err) {
    document.getElementById('gps').innerHTML = `<span class="pastille" style="background:var(--rouge)"></span><span>${e(err.message)}</span>`;
    document.getElementById('carte').remove();
    document.getElementById('choix').innerHTML = `<div class="pile"><button class="btn btn-principal btn-plein" onclick="router()">Réessayer</button>
      <button class="btn btn-plein" id="sans-gps">Continuer sans position</button>
      <p class="tres-petit">Sans position, la visite ne pourra pas être placée sur la carte de votre responsable.</p></div>`;
    document.getElementById('sans-gps').onclick = () => choixEntreprise({ lat: null, lng: null, precision: null }, { crm: [], lieux: [] }, entrepriseImposee);
    return;
  }
  const gps = document.getElementById('gps');
  gps.classList.add('ok');
  gps.innerHTML = `<span class="pastille"></span><span>Position enregistrée · précision ± ${pos.precision} m</span>`;
  miniCarte(document.getElementById('carte'), pos.lat, pos.lng, pos.precision);
  document.getElementById('choix').innerHTML = '<div class="vide"><span class="chargement"></span><br>Recherche des entreprises autour de vous…</div>';

  let autour;
  try { autour = await API.get(`/api/autour?lat=${pos.lat}&lng=${pos.lng}`); }
  catch {
    // Hors ligne : on cherche dans la dernière liste d'entreprises enregistrée sur le téléphone.
    const cache = await API.lire('/api/entreprises').catch(() => []);
    autour = { crm: (Array.isArray(cache) ? cache : []).filter((x) => x.lat != null).map((x) => ({ ...x, distance: Math.round(distance(pos, x)) }))
      .filter((x) => x.distance < 400).sort((a, b) => a.distance - b.distance), lieux: [] };
  }
  choixEntreprise(pos, autour, entrepriseImposee);
}

function distance(a, b) {
  const R = 6371000, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function choixEntreprise(pos, autour, entrepriseImposee) {
  const z = document.getElementById('choix');
  if (entrepriseImposee) {
    const ent = await API.lire(`/api/entreprises/${entrepriseImposee}`).catch(() => null);
    if (ent) {
      z.innerHTML = `<div class="carte pile"><h3>Visite chez</h3><h2>${e(ent.nom)}</h2>
        ${ent.lat != null && pos.lat != null ? `<p class="petit discret">Vous êtes à ${Math.round(distance(pos, ent))} m de l'adresse enregistrée.</p>` : ''}
        <button class="btn btn-principal btn-plein" id="go">${ic('visite')} Démarrer la visite</button></div>`;
      document.getElementById('go').onclick = () => demarrerVisite(pos, autour, { entreprise_id: ent.id, entreprise_nom: ent.nom });
      return;
    }
  }
  const crm = autour.crm || [], lieux = autour.lieux || [];
  z.innerHTML = `
    ${crm.length ? `<section class="carte"><div class="carte-titre"><h3>Dans votre CRM, à proximité</h3></div>
      ${crm.map((x, i) => `<button class="option-lieu" data-crm="${i}"><span class="icone-rond">${ic('entreprise')}</span>
        <span class="corps" style="flex:1;min-width:0"><b>${e(x.nom)}</b><br><span class="badge st-${x.statut}">${U.STATUTS[x.statut]}</span> <span class="tres-petit">${e(x.secteur || '')}</span></span>
        <span class="dist">${x.distance} m</span></button>`).join('')}</section>` : ''}
    ${lieux.length ? `<section class="carte"><div class="carte-titre"><h3>Lieux détectés autour de vous</h3><span class="tres-petit">OpenStreetMap</span></div>
      ${lieux.map((x, i) => `<button class="option-lieu" data-osm="${i}"><span class="icone-rond" style="background:var(--vert-doux);color:var(--vert)">${ic('cible')}</span>
        <span style="flex:1;min-width:0"><b>${e(x.nom)}</b><br><span class="tres-petit">${e(x.categorie || '')}</span></span>
        <span class="dist">${x.distance} m</span></button>`).join('')}</section>` : ''}
    <section class="carte pile">
      <h3>${crm.length || lieux.length ? 'Une autre entreprise ?' : 'Quelle entreprise visitez-vous ?'}</h3>
      ${autour.adresse ? `<p class="petit discret" style="margin:0">📍 ${e(autour.adresse)}${autour.ville ? ', ' + e(autour.ville) : ''}</p>` : ''}
      <label class="champ"><span>Nom de l'entreprise</span><input id="nom-ent" placeholder="Ex. : Société Générale Congo" autocomplete="off"></label>
      <label class="champ"><span>Secteur (facultatif)</span><input id="secteur-ent" placeholder="Banque, BTP, Santé, Commerce…" list="secteurs"></label>
      <datalist id="secteurs">${['Banque / Finance', 'Assurance', 'Pétrole / Énergie', 'BTP', 'Télécoms', 'Santé', 'Commerce', 'Industrie', 'Administration', 'ONG', 'Éducation', 'Transport / Logistique', 'Hôtellerie'].map((s) => `<option value="${s}">`).join('')}</datalist>
      <button class="btn btn-principal btn-plein" id="nouvelle">${ic('plus')} Démarrer la visite</button>
    </section>`;
  z.querySelectorAll('[data-crm]').forEach((b) => b.onclick = () => {
    const x = crm[b.dataset.crm]; demarrerVisite(pos, autour, { entreprise_id: x.id, entreprise_nom: x.nom });
  });
  z.querySelectorAll('[data-osm]').forEach((b) => b.onclick = () => {
    const x = lieux[b.dataset.osm];
    demarrerVisite(pos, autour, { nouvelle_entreprise: { id: U.uuid(), nom: x.nom, secteur: x.categorie, telephone: x.telephone, ville: autour.ville, source: 'Visite terrain' } });
  });
  document.getElementById('nouvelle').onclick = () => {
    const nom = document.getElementById('nom-ent').value.trim();
    if (!nom) { U.toast("Indiquez le nom de l'entreprise", 'erreur'); document.getElementById('nom-ent').focus(); return; }
    demarrerVisite(pos, autour, { nouvelle_entreprise: { id: U.uuid(), nom, secteur: document.getElementById('secteur-ent').value, ville: autour.ville, source: 'Visite terrain' } });
  };
}

async function demarrerVisite(pos, autour, cible) {
  const visite = {
    id: U.uuid(), type: 'visite', statut: 'en_cours', debut: new Date().toISOString(),
    lat: pos.lat, lng: pos.lng, precision_m: pos.precision, adresse: autour.adresse || null,
    ...cible,
  };
  const corps = { ...visite }; delete corps.entreprise_nom;
  const r = await API.ecrire('POST', '/api/activites', corps).catch((err) => { U.toast(err.message, 'erreur'); return null; });
  if (!r) return;
  Brouillons.set({ ...visite, entreprise_nom: cible.entreprise_nom || cible.nouvelle_entreprise?.nom, personnes: [] });
  if (!r.__enAttente) Brouillons.suppr(visite.id);
  U.toast(r.__enAttente ? 'Visite enregistrée sur le téléphone (envoi dès le retour du réseau)' : 'Visite démarrée ✔', 'ok');
  location.hash = `#/activite/${visite.id}`;
}

// ───────────── Fiche de visite / d'activité ─────────────
async function ficheActivite(id) {
  const p = params();
  let a, nouvelle = !id;
  if (id) {
    titre('Fiche de visite');
    chargement();
    a = await API.lire(`/api/activites/${id}`).catch(() => null);
    const brouillon = Brouillons.get(id);
    if (!a || a.__horsLigne) a = brouillon ? { ...a, ...brouillon } : a;
    if (!a) throw new Error('Activité introuvable sur ce téléphone.');
  } else {
    a = { id: U.uuid(), type: p.get('type') || 'appel', debut: new Date().toISOString(), personnes: [], entreprise_id: p.get('entreprise') || null, statut: 'terminee' };
  }
  titre(a.type === 'visite' ? (a.statut === 'en_cours' ? 'Visite en cours' : 'Fiche de visite') : nouvelle ? 'Nouvelle activité' : U.TYPES[a.type]);
  const modifiable = a.utilisateur_id ? a.utilisateur_id === moi.id || moi.role === 'manager' : true;
  let entreprises = [];
  if (nouvelle) entreprises = await API.lire('/api/entreprises').catch(() => []);
  const entImposee = nouvelle && a.entreprise_id ? entreprises.find((x) => x.id === a.entreprise_id) : null;
  const personnes = a.personnes?.length ? a.personnes : [{}];
  const debutLocal = (iso) => { const d = new Date(iso); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

  $vue.innerHTML = `
    <a class="retour" href="${a.entreprise_id ? '#/entreprise/' + a.entreprise_id : '#/'}">${ic('retour')} Retour</a>
    ${a.type === 'visite' ? `
      <div class="carte ${a.statut === 'en_cours' ? 'visite-en-cours' : ''}">
        <div class="ligne-entre"><span class="badge ${a.statut === 'en_cours' ? 'en-direct' : ''}">${a.statut === 'en_cours' ? 'Visite en cours' : 'Visite terminée'}</span>
          <span class="petit discret tabnum">${U.heure(a.debut)}${a.fin ? ' – ' + U.heure(a.fin) : ''} · ${U.duree(a.debut, a.fin)}</span></div>
        <h2 style="margin:10px 0 4px">${e(a.entreprise_nom || a.nouvelle_entreprise?.nom || '')}</h2>
        <div class="petit discret">${a.adresse ? '📍 ' + e(a.adresse) + '<br>' : ''}${a.lat != null ? `GPS ${(+a.lat).toFixed(5)}, ${(+a.lng).toFixed(5)}${a.precision_m ? ` (± ${Math.round(a.precision_m)} m)` : ''}` : 'Sans position GPS'}
          · ${U.date(a.debut)}${a.utilisateur_nom && a.utilisateur_id !== moi.id ? ' · ' + e(a.utilisateur_nom) : ''}</div>
      </div>` : ''}
    <form id="fiche" class="pile">
      ${nouvelle ? `
        <section class="carte pile">
          <label class="champ"><span>Type d'activité</span></label>
          <div class="puces" id="types">${['appel', 'email', 'rdv', 'note', 'visite'].map((t) => `<button type="button" class="puce" data-type="${t}" aria-pressed="${a.type === t}">${t === 'visite' ? 'Visite (déjà faite)' : U.TYPES[t]}</button>`).join('')}</div>
          <label class="champ"><span>Entreprise</span>
            <input id="ent-recherche" list="liste-ent" placeholder="Rechercher ou saisir une nouvelle entreprise" value="${e(entImposee?.nom || '')}" autocomplete="off" ${entImposee ? 'readonly' : ''}></label>
          <datalist id="liste-ent">${entreprises.map((x) => `<option value="${e(x.nom)}">${e(x.ville || '')}</option>`).join('')}</datalist>
          <p class="tres-petit" id="ent-info" style="margin:0"></p>
          <label class="champ"><span id="lib-date">Date et heure</span><input type="datetime-local" name="debut" value="${debutLocal(a.debut)}"></label>
        </section>` : ''}
      <section class="carte pile">
        <div class="carte-titre" style="margin:0"><h3>${a.type === 'appel' ? 'Personnes contactées' : 'Personnes rencontrées'}</h3>
          <button type="button" class="btn btn-petit" id="ajout-pers">${ic('plus')} Ajouter</button></div>
        <div id="personnes">${personnes.map(blocPersonne).join('')}</div>
      </section>
      <section class="carte pile">
        <label class="champ"><span>Objet</span><input name="objet" list="objets" value="${e(a.objet || '')}" placeholder="Objet de l'échange"></label>
        <datalist id="objets">${OBJETS.map((o) => `<option value="${o}">`).join('')}</datalist>
        <label class="champ"><span>Résultat</span></label>
        <div class="puces" id="resultats">${Object.entries(U.RESULTATS).map(([k, v]) => `<button type="button" class="puce" data-res="${k}" aria-pressed="${a.resultat === k}">${v}</button>`).join('')}</div>
        <label class="champ"><span>Compte rendu / notes</span><textarea name="notes" placeholder="Besoins exprimés, budget, décideurs, objections…">${e(a.notes || '')}</textarea></label>
      </section>
      <section class="carte pile">
        <label class="champ"><span>Prochaine action</span><input name="prochaine_action" value="${e(a.prochaine_action || '')}" placeholder="Ex. : envoyer la proposition, rappeler le DG"></label>
        <div class="grille-2">
          <label class="champ"><span>Date de relance</span><input type="date" name="date_relance" value="${e(a.date_relance || '')}"></label>
          <div class="champ"><span style="display:block;font-size:13px;font-weight:600;color:var(--texte-2);margin-bottom:5px">Raccourcis</span>
            <div class="puces">${[[2, '+2 j'], [7, '+7 j'], [30, '+1 mois']].map(([j, l]) => `<button type="button" class="puce" data-j="${j}" style="padding:8px 10px">${l}</button>`).join('')}</div></div>
        </div>
      </section>
      ${modifiable ? `<div class="barre-actions">
        ${a.type === 'visite' && a.statut === 'en_cours'
          ? `<button type="submit" class="btn" data-action="enregistrer">Enregistrer</button><button type="submit" class="btn btn-vert" data-action="cloturer">${ic('verifier')} Clôturer la visite</button>`
          : `<button type="button" class="btn btn-danger" id="supprimer" ${nouvelle ? 'disabled' : ''}>Supprimer</button><button type="submit" class="btn btn-principal" data-action="enregistrer">Enregistrer</button>`}
      </div>` : '<p class="tres-petit">Fiche en lecture seule (activité d’un autre commercial).</p>'}
    </form>`;

  const form = document.getElementById('fiche');
  let resultat = a.resultat || null, type = a.type;
  form.querySelectorAll('[data-res]').forEach((b) => b.onclick = () => {
    resultat = resultat === b.dataset.res ? null : b.dataset.res;
    form.querySelectorAll('[data-res]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.res === resultat));
  });
  form.querySelectorAll('[data-type]').forEach((b) => b.onclick = () => {
    type = b.dataset.type;
    form.querySelectorAll('[data-type]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.type === type));
  });
  form.querySelectorAll('[data-j]').forEach((b) => b.onclick = () => {
    form.date_relance.value = U.jourLocal(new Date(Date.now() + b.dataset.j * 864e5));
  });
  document.getElementById('ajout-pers').onclick = () => document.getElementById('personnes').insertAdjacentHTML('beforeend', blocPersonne({}));
  document.getElementById('personnes').addEventListener('click', (ev) => { if (ev.target.closest('.suppr')) ev.target.closest('.personne').remove(); });
  const recherche = document.getElementById('ent-recherche');
  const entTrouvee = () => entImposee || entreprises.find((x) => x.nom.toLowerCase() === recherche?.value.trim().toLowerCase());
  if (recherche && !entImposee) recherche.oninput = () => {
    const v = recherche.value.trim();
    document.getElementById('ent-info').textContent = !v ? '' : entTrouvee() ? '✔ Entreprise existante dans le CRM' : '➕ Nouvelle entreprise : elle sera ajoutée au CRM comme prospect';
  };
  document.getElementById('supprimer')?.addEventListener('click', async () => {
    if (!confirm('Supprimer définitivement cette activité ?')) return;
    await API.ecrire('DELETE', `/api/activites/${a.id}`);
    Brouillons.suppr(a.id);
    U.toast('Activité supprimée'); history.back();
  });

  form.onsubmit = async (ev) => {
    ev.preventDefault();
    const action = ev.submitter?.dataset.action || 'enregistrer';
    const corps = {
      type, objet: form.objet.value, resultat, notes: form.notes.value, prochaine_action: form.prochaine_action.value,
      date_relance: form.date_relance.value || null,
      personnes: [...form.querySelectorAll('.personne')].map((d) => ({
        nom: d.querySelector('[data-p=nom]').value, fonction: d.querySelector('[data-p=fonction]').value,
        telephone: d.querySelector('[data-p=telephone]').value, email: d.querySelector('[data-p=email]').value,
      })),
    };
    if (form.date_relance.value) corps.relance_faite = false;
    if (action === 'cloturer') { corps.statut = 'terminee'; corps.fin = new Date().toISOString(); }
    let methode = 'PUT', chemin = `/api/activites/${a.id}`;
    if (nouvelle) {
      const nom = recherche.value.trim();
      if (!nom) { U.toast("Choisissez ou saisissez l'entreprise", 'erreur'); recherche.focus(); return; }
      const ent = entTrouvee();
      Object.assign(corps, { id: a.id, debut: new Date(form.debut.value).toISOString(), statut: 'terminee' },
        ent ? { entreprise_id: ent.id } : { nouvelle_entreprise: { id: U.uuid(), nom, source: type === 'appel' ? 'Téléprospection' : 'Saisie manuelle' } });
      if (type === 'visite') corps.fin = corps.debut;
      methode = 'POST'; chemin = '/api/activites';
    }
    const btn = ev.submitter; if (btn) btn.disabled = true;
    try {
      const r = await API.ecrire(methode, chemin, corps);
      if (r.__enAttente) {
        if (!nouvelle) Brouillons.set({ ...a, ...corps });
        if (action === 'cloturer') Brouillons.suppr(a.id);
      } else Brouillons.suppr(a.id);
      U.toast(action === 'cloturer' ? 'Visite clôturée ✔' : 'Fiche enregistrée ✔', 'ok');
      location.hash = action === 'cloturer' || nouvelle ? (r.entreprise_id ? `#/entreprise/${r.entreprise_id}` : '#/') : location.hash;
      if (action !== 'cloturer' && !nouvelle) router();
    } catch (err) { U.toast(err.message, 'erreur'); if (btn) btn.disabled = false; }
  };
}

function blocPersonne(p) {
  return `<div class="personne pile">
    <button type="button" class="btn btn-petit btn-fantome suppr" aria-label="Retirer">✕</button>
    <div class="grille-2">
      <label class="champ"><span>Nom</span><input data-p="nom" value="${e(p.nom || '')}" placeholder="Nom et prénom"></label>
      <label class="champ"><span>Fonction</span><input data-p="fonction" value="${e(p.fonction || '')}" placeholder="DG, DRH, Comptable…" list="fonctions"></label>
    </div>
    <div class="grille-2">
      <label class="champ"><span>Téléphone</span><input data-p="telephone" type="tel" inputmode="tel" value="${e(p.telephone || '')}" placeholder="+242 06…"></label>
      <label class="champ"><span>E-mail</span><input data-p="email" type="email" inputmode="email" value="${e(p.email || '')}"></label>
    </div>
    <datalist id="fonctions">${['Directeur général', 'DRH', 'Directeur financier', 'Responsable formation', 'Comptable', 'Assistante de direction', 'Gérant'].map((f) => `<option value="${f}">`).join('')}</datalist>
  </div>`;
}

// ───────────── Entreprises (CRM) ─────────────
let filtreStatut = '';
async function listeEntreprises() {
  titre('Entreprises');
  chargement();
  const toutes = await API.lire('/api/entreprises');
  $vue.innerHTML = `
    <div class="recherche pile">
      <div class="ligne"><input id="q" type="search" placeholder="Rechercher une entreprise, une ville…" autocomplete="off">
        <a class="btn btn-principal" href="#/entreprise/nouvelle" aria-label="Nouvelle entreprise">${ic('plus')}</a></div>
      <div class="puces">${[['', 'Toutes'], ...Object.entries(U.STATUTS)].map(([k, v]) => `<button class="puce" data-st="${k}" aria-pressed="${filtreStatut === k}">${v}</button>`).join('')}</div>
    </div>
    <section class="carte" style="padding:4px 14px"><ul class="liste" id="liste"></ul></section>`;
  const q = document.getElementById('q');
  const afficher = () => {
    const t = q.value.trim().toLowerCase();
    const res = toutes.filter((x) => (!filtreStatut || x.statut === filtreStatut) &&
      (!t || [x.nom, x.ville, x.secteur, x.adresse].some((v) => v && v.toLowerCase().includes(t))));
    document.getElementById('liste').innerHTML = res.length ? res.map((x) => `<li><a class="element" href="#/entreprise/${x.id}">
      <span class="icone-rond">${ic('entreprise')}</span>
      <span class="corps"><span class="titre">${e(x.nom)}</span><span class="petit discret">${e([x.secteur, x.ville].filter(Boolean).join(' · ') || '—')}</span>
        <span class="tres-petit">${x.derniere_activite ? 'Dernière activité ' + U.depuis(x.derniere_activite) : 'Aucune activité'}</span></span>
      <span class="badge st-${x.statut}">${U.STATUTS[x.statut]}</span></a></li>`).join('') : '<li class="vide">Aucune entreprise trouvée.</li>';
  };
  q.oninput = afficher;
  document.querySelectorAll('[data-st]').forEach((b) => b.onclick = () => {
    filtreStatut = b.dataset.st;
    document.querySelectorAll('[data-st]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.st === filtreStatut));
    afficher();
  });
  afficher();
}

async function ficheEntreprise(id) {
  chargement();
  const x = await API.lire(`/api/entreprises/${id}`);
  titre(x.nom);
  const tel = x.telephone || x.contacts?.find((c) => c.telephone)?.telephone;
  $vue.innerHTML = `
    <a class="retour" href="#/entreprises">${ic('retour')} Entreprises</a>
    <section class="carte pile">
      <div class="ligne-entre"><h1 style="font-size:20px">${e(x.nom)}</h1><a class="btn btn-petit" href="#/entreprise/${x.id}/modifier">${ic('modifier')}</a></div>
      <div class="petit discret">${e([x.secteur, x.ville].filter(Boolean).join(' · '))}</div>
      ${x.adresse ? `<div class="petit">📍 ${e(x.adresse)}</div>` : ''}
      <label class="champ"><span>Statut</span><select id="statut">${Object.entries(U.STATUTS).map(([k, v]) => `<option value="${k}" ${x.statut === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      ${x.potentiel ? `<div class="petit">Potentiel : <b>${U.argent(x.potentiel)}</b></div>` : ''}
      <div class="actions-rapides">
        ${tel ? `<a class="btn" href="tel:${e(tel)}">${ic('appel')}Appeler</a>` : `<button class="btn" disabled>${ic('appel')}Appeler</button>`}
        ${x.lat != null ? `<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}">${ic('itineraire')}Itinéraire</a>` : `<button class="btn" disabled>${ic('itineraire')}Itinéraire</button>`}
        <a class="btn" href="#/activite/nouvelle?type=appel&entreprise=${x.id}">${ic('note')}Activité</a>
        <a class="btn" href="#/visite?entreprise=${x.id}">${ic('visite')}Visite</a>
      </div>
      ${x.lat != null ? '<div id="carte-ent" class="mini-carte" style="height:150px"></div>' : '<p class="tres-petit" style="margin:0">Pas encore géolocalisée : elle le sera automatiquement à la première visite.</p>'}
    </section>
    <section class="carte">
      <div class="carte-titre"><h3>Contacts (${x.contacts.length})</h3><button class="btn btn-petit" id="ajout-contact">${ic('plus')} Ajouter</button></div>
      <form id="form-contact" class="pile cache" style="margin-bottom:12px">${blocPersonne({}).replace('<button type="button" class="btn btn-petit btn-fantome suppr" aria-label="Retirer">✕</button>', '')}
        <button class="btn btn-principal btn-plein">Enregistrer le contact</button></form>
      ${x.contacts.length ? `<ul class="liste">${x.contacts.map((c) => `<li><div class="element"><span class="icone-rond" style="background:var(--bleu-doux);color:var(--bleu)">${e((c.nom || '?')[0].toUpperCase())}</span>
        <span class="corps"><span class="titre">${e(c.nom)}</span><span class="petit discret">${e(c.fonction || '')}</span>
        <span class="petit">${c.telephone ? `<a href="tel:${e(c.telephone)}">${e(c.telephone)}</a>` : ''} ${c.email ? `<a href="mailto:${e(c.email)}">${e(c.email)}</a>` : ''}</span></span></div></li>`).join('')}</ul>`
        : '<div class="vide">Aucun contact. Les personnes rencontrées en visite sont ajoutées automatiquement.</div>'}
    </section>
    <section class="carte"><div class="carte-titre"><h3>Historique (${x.activites.length})</h3></div>
      ${x.activites.length ? `<ul class="liste">${x.activites.map((a) => `<li><a class="element" href="#/activite/${a.id}"><span class="icone-rond">${ic(a.type)}</span>
        <span class="corps"><span class="titre">${U.TYPES_COURTS[a.type]}${a.objet ? ' · ' + e(a.objet) : ''}</span>
        <span class="petit discret">${U.dateHeure(a.debut)} · ${e(a.utilisateur_nom)}</span>
        ${a.notes ? `<span class="petit" style="display:block;white-space:pre-line">${e(a.notes.slice(0, 160))}${a.notes.length > 160 ? '…' : ''}</span>` : ''}</span>
        ${a.resultat ? `<span class="badge rs-${a.resultat}">${U.RESULTATS[a.resultat]}</span>` : a.statut === 'en_cours' ? '<span class="badge en-direct">En cours</span>' : ''}</a></li>`).join('')}</ul>`
        : '<div class="vide">Aucune activité.</div>'}
    </section>`;
  if (x.lat != null) setTimeout(() => miniCarte(document.getElementById('carte-ent'), x.lat, x.lng, 0), 0);
  document.getElementById('statut').onchange = async (ev) => {
    await API.ecrire('PUT', `/api/entreprises/${x.id}`, { statut: ev.target.value });
    U.toast('Statut mis à jour', 'ok');
  };
  const fc = document.getElementById('form-contact');
  document.getElementById('ajout-contact').onclick = () => fc.classList.toggle('cache');
  fc.onsubmit = async (ev) => {
    ev.preventDefault();
    const v = (k) => fc.querySelector(`[data-p=${k}]`).value;
    if (!v('nom').trim()) { U.toast('Le nom est obligatoire', 'erreur'); return; }
    await API.ecrire('POST', '/api/contacts', { id: U.uuid(), entreprise_id: x.id, nom: v('nom'), fonction: v('fonction'), telephone: v('telephone'), email: v('email') });
    U.toast('Contact ajouté', 'ok'); router();
  };
}

async function formEntreprise(id) {
  titre(id ? "Modifier l'entreprise" : 'Nouveau prospect');
  const x = id ? await API.lire(`/api/entreprises/${id}`) : { statut: 'prospect' };
  const champ = (n, l, attrs = '') => `<label class="champ"><span>${l}</span><input name="${n}" value="${e(x[n] ?? '')}" ${attrs}></label>`;
  $vue.innerHTML = `
    <a class="retour" href="${id ? '#/entreprise/' + id : '#/entreprises'}">${ic('retour')} Retour</a>
    <form id="fe" class="carte pile">
      ${champ('nom', "Nom de l'entreprise *", 'required')}
      <div class="grille-2">${champ('secteur', 'Secteur', 'list="secteurs2"')}
        <label class="champ"><span>Statut</span><select name="statut">${Object.entries(U.STATUTS).map(([k, v]) => `<option value="${k}" ${x.statut === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
      <datalist id="secteurs2">${['Banque / Finance', 'Assurance', 'Pétrole / Énergie', 'BTP', 'Télécoms', 'Santé', 'Commerce', 'Industrie', 'Administration', 'ONG', 'Éducation', 'Transport / Logistique', 'Hôtellerie'].map((s) => `<option value="${s}">`).join('')}</datalist>
      <div class="grille-2">${champ('telephone', 'Téléphone', 'type="tel"')}${champ('email', 'E-mail', 'type="email"')}</div>
      ${champ('adresse', 'Adresse')}
      <div class="grille-2">${champ('ville', 'Ville', 'list="villes"')}${champ('potentiel', 'Potentiel (FCFA)', 'type="number" inputmode="numeric" min="0" step="1000"')}</div>
      <datalist id="villes">${['Brazzaville', 'Pointe-Noire', 'Dolisie', 'Nkayi', 'Ouesso', 'Owando', 'Oyo', 'Impfondo'].map((s) => `<option value="${s}">`).join('')}</datalist>
      ${champ('source', 'Source', 'list="sources" placeholder="Visite terrain, recommandation, salon…"')}
      <datalist id="sources">${['Visite terrain', 'Téléprospection', 'Recommandation', 'Salon / événement', 'Site web', 'Réseaux sociaux'].map((s) => `<option value="${s}">`).join('')}</datalist>
      <label class="champ"><span>Notes</span><textarea name="notes">${e(x.notes || '')}</textarea></label>
      <button class="btn btn-principal btn-plein">Enregistrer</button>
    </form>`;
  document.getElementById('fe').onsubmit = async (ev) => {
    ev.preventDefault();
    const corps = Object.fromEntries(new FormData(ev.target));
    if (!corps.nom.trim()) return;
    try {
      const r = id ? await API.ecrire('PUT', `/api/entreprises/${id}`, corps) : await API.ecrire('POST', '/api/entreprises', { ...corps, id: U.uuid() });
      U.toast('Entreprise enregistrée ✔', 'ok');
      location.hash = `#/entreprise/${r.id}`;
    } catch (err) { U.toast(err.message, 'erreur'); }
  };
}

// ───────────── Relances ─────────────
async function relances() {
  titre('Mes relances');
  chargement();
  const toutes = await API.lire('/api/relances');
  const j = U.jourLocal();
  const groupes = [['En retard', toutes.filter((r) => r.date_relance < j)], ["Aujourd'hui", toutes.filter((r) => r.date_relance === j)], ['À venir', toutes.filter((r) => r.date_relance > j)]];
  majBadgeRelances(groupes[0][1].length + groupes[1][1].length);
  $vue.innerHTML = toutes.length ? groupes.filter(([, l]) => l.length).map(([t, l]) => `<section class="carte"><div class="carte-titre"><h3>${t} (${l.length})</h3></div>
    <ul class="liste">${l.map(ligneRelance).join('')}</ul></section>`).join('')
    : '<div class="carte vide">Aucune relance prévue. Ajoutez une date de relance dans vos fiches de visite ou d’appel.</div>';
}

// ───────────── Profil ─────────────
async function profil() {
  titre('Mon profil');
  const n = API.fileAttente().length;
  $vue.innerHTML = `
    <section class="carte pile">
      <h2>${e(moi.nom)}</h2><div class="discret petit">${e(moi.email)}${moi.zone ? ' · Zone : ' + e(moi.zone) : ''}</div>
      ${moi.role === 'manager' ? '<a class="btn btn-plein" href="/dashboard/">Ouvrir le tableau de bord</a>' : ''}
    </section>
    <section class="carte pile">
      <h3>Synchronisation</h3>
      <p class="petit" style="margin:0">${n ? `${n} opération(s) enregistrée(s) sur le téléphone, en attente de réseau.` : 'Toutes vos données sont envoyées au serveur.'}</p>
      <button class="btn btn-plein" id="sync">Synchroniser maintenant</button>
    </section>
    <form class="carte pile" id="mdp">
      <h3>Changer mon mot de passe</h3>
      <label class="champ"><span>Mot de passe actuel</span><input type="password" name="actuel" autocomplete="current-password" required></label>
      <label class="champ"><span>Nouveau mot de passe (8 caractères min.)</span><input type="password" name="nouveau" autocomplete="new-password" minlength="8" required></label>
      <button class="btn btn-plein">Mettre à jour</button>
    </form>
    <section class="carte pile">
      <h3>Installer l'application</h3>
      <p class="petit" style="margin:0">Android (Chrome) : menu ⋮ → « Ajouter à l'écran d'accueil ».<br>iPhone (Safari) : bouton Partager → « Sur l'écran d'accueil ».</p>
    </section>
    <p class="tres-petit">Confidentialité : votre position n'est enregistrée qu'au moment où vous démarrez une visite. Aucun suivi en continu.</p>
    <button class="btn btn-danger btn-plein" id="deco">Se déconnecter</button>`;
  document.getElementById('sync').onclick = async () => { await API.synchroniser(); router(); };
  document.getElementById('deco').onclick = () => {
    if (API.fileAttente().length && !confirm('Des données ne sont pas encore envoyées et seront perdues. Se déconnecter quand même ?')) return;
    API.deconnexion();
  };
  document.getElementById('mdp').onsubmit = async (ev) => {
    ev.preventDefault();
    try { await API.ecrire('PUT', '/api/moi/mot-de-passe', Object.fromEntries(new FormData(ev.target))); U.toast('Mot de passe modifié', 'ok'); ev.target.reset(); }
    catch (err) { U.toast(err.message, 'erreur'); }
  };
}

// ───────────── Démarrage ─────────────
if (moi) {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/app/sw.js', { scope: '/app/' }).catch(() => {});
  API.synchroniser();
  router();
}
