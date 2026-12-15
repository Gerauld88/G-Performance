// Base de données : Turso (libSQL) en ligne, ou fichier SQLite local par défaut.
//   En ligne  : TURSO_DATABASE_URL=libsql://xxx.turso.io  +  TURSO_AUTH_TOKEN=...
//   En local  : rien à configurer (fichier donnees/terrain.db, ou DB_PATH).
'use strict';
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { createClient } = require('@libsql/client');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'donnees', 'terrain.db');
const URL_TURSO = process.env.TURSO_DATABASE_URL;
if (!URL_TURSO) fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const client = createClient(URL_TURSO
  ? { url: URL_TURSO, authToken: process.env.TURSO_AUTH_TOKEN }
  : { url: 'file:' + DB_PATH });

const SCHEMA = `

CREATE TABLE IF NOT EXISTS utilisateurs (
  id            TEXT PRIMARY KEY,
  nom           TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  telephone     TEXT,
  role          TEXT NOT NULL CHECK (role IN ('commercial','manager')),
  zone          TEXT,
  mot_de_passe  TEXT NOT NULL,
  actif         INTEGER NOT NULL DEFAULT 1,
  cree_le       TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  jeton         TEXT PRIMARY KEY,
  utilisateur_id TEXT NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  expire_le     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS entreprises (
  id            TEXT PRIMARY KEY,
  nom           TEXT NOT NULL,
  secteur       TEXT,
  adresse       TEXT,
  ville         TEXT,
  lat           REAL,
  lng           REAL,
  telephone     TEXT,
  email         TEXT,
  statut        TEXT NOT NULL DEFAULT 'prospect'
                CHECK (statut IN ('prospect','qualifie','proposition','client','perdu')),
  potentiel     REAL,
  source        TEXT,
  responsable_id TEXT REFERENCES utilisateurs(id),
  notes         TEXT,
  cree_par      TEXT REFERENCES utilisateurs(id),
  cree_le       TEXT NOT NULL,
  maj_le        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ent_nom ON entreprises(nom);

CREATE TABLE IF NOT EXISTS contacts (
  id            TEXT PRIMARY KEY,
  entreprise_id TEXT NOT NULL REFERENCES entreprises(id) ON DELETE CASCADE,
  nom           TEXT NOT NULL,
  fonction      TEXT,
  telephone     TEXT,
  email         TEXT,
  notes         TEXT,
  cree_le       TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contacts_ent ON contacts(entreprise_id);

CREATE TABLE IF NOT EXISTS activites (
  id            TEXT PRIMARY KEY,
  type          TEXT NOT NULL CHECK (type IN ('visite','appel','email','rdv','note')),
  utilisateur_id TEXT NOT NULL REFERENCES utilisateurs(id),
  entreprise_id TEXT REFERENCES entreprises(id) ON DELETE SET NULL,
  debut         TEXT NOT NULL,
  fin           TEXT,
  lat           REAL,
  lng           REAL,
  precision_m   REAL,
  adresse       TEXT,
  personnes     TEXT NOT NULL DEFAULT '[]',
  objet         TEXT,
  resultat      TEXT CHECK (resultat IS NULL OR resultat IN
                ('interesse','a_relancer','pas_interesse','devis','signe','injoignable')),
  prochaine_action TEXT,
  date_relance  TEXT,
  relance_faite INTEGER NOT NULL DEFAULT 0,
  notes         TEXT,
  statut        TEXT NOT NULL DEFAULT 'terminee' CHECK (statut IN ('en_cours','terminee')),
  cree_le       TEXT NOT NULL,
  maj_le        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_act_debut ON activites(debut);
CREATE INDEX IF NOT EXISTS idx_act_user ON activites(utilisateur_id, debut);
CREATE INDEX IF NOT EXISTS idx_act_ent ON activites(entreprise_id);
`;

/** Convertit un résultat libSQL en objets JavaScript simples. */
const enObjet = (r, ligne) => Object.fromEntries(r.columns.map((c, i) => [c, ligne[i]]));
const nettoyerArgs = (args) => args.map((v) => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : v));

/** Petites fonctions d'accès : get (1 ligne), all (toutes), run (écriture). */
function acces(cible) {
  const exec = (sql, args) => cible.execute({ sql, args: nettoyerArgs(args) });
  return {
    get: async (sql, ...args) => { const r = await exec(sql, args); return r.rows.length ? enObjet(r, r.rows[0]) : undefined; },
    all: async (sql, ...args) => { const r = await exec(sql, args); return r.rows.map((l) => enObjet(r, l)); },
    run: async (sql, ...args) => { const r = await exec(sql, args); return { changes: r.rowsAffected }; },
  };
}

const db = {
  ...acces(client),
  /** Plusieurs écritures d'un coup (tout ou rien). */
  lot: (instructions) => client.batch(instructions.map(([sql, ...args]) => ({ sql, args: nettoyerArgs(args) })), 'write'),
  /** Transaction : fn reçoit un objet { get, all, run } ; tout est annulé en cas d'erreur. */
  async transaction(fn) {
    const tx = await client.transaction('write');
    try { const r = await fn(acces(tx)); await tx.commit(); return r; }
    catch (e) { await tx.rollback().catch(() => {}); throw e; }
    finally { tx.close(); }
  },
};

/** Crée les tables si besoin (à appeler au démarrage). */
async function initialiser() {
  await client.executeMultiple(SCHEMA);
}

const maintenant = () => new Date().toISOString();
const nouvelId = () => crypto.randomUUID();

function hacherMotDePasse(mdp) {
  const sel = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(mdp, sel, 64).toString('hex');
  return `${sel}:${hash}`;
}
function verifierMotDePasse(mdp, stocke) {
  const [sel, hash] = String(stocke).split(':');
  if (!sel || !hash) return false;
  const calc = crypto.scryptSync(mdp, sel, 64);
  const attendu = Buffer.from(hash, 'hex');
  return attendu.length === calc.length && crypto.timingSafeEqual(attendu, calc);
}

/** Distance en mètres entre deux points GPS (formule de haversine). */
function distanceM(lat1, lng1, lat2, lng2) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

module.exports = { db, initialiser, ENLIGNE: Boolean(URL_TURSO), DB_PATH, maintenant, nouvelId, hacherMotDePasse, verifierMotDePasse, distanceM };
