// Base de données SQLite (module intégré à Node 22+, aucune dépendance à installer).
'use strict';
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'donnees', 'terrain.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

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
`);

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

/** Transaction simple autour d'une fonction. */
function transaction(fn) {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; }
  catch (e) { db.exec('ROLLBACK'); throw e; }
}

module.exports = { db, DB_PATH, maintenant, nouvelId, hacherMotDePasse, verifierMotDePasse, distanceM, transaction };
