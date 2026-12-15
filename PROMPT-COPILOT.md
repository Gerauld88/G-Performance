# Prompt pour GitHub Copilot (VS Code, mode Agent)

> Mode d'emploi : dans VS Code, ouvrez un dossier vide, ouvrez Copilot Chat, choisissez le mode **Agent**,
> puis collez tout le texte ci-dessous (à partir de « RÔLE »). Si Copilot s'arrête avant la fin,
> écrivez simplement : « Continue avec la phase suivante ».

---

RÔLE
Tu es un développeur full-stack senior. Tu vas créer, du début à la fin, l'application décrite
ci-dessous. Tu crées toi-même tous les fichiers, tu installes les dépendances, tu lances
l'application et tu corriges les erreurs jusqu'à ce que tout fonctionne. Suis le « PLAN DE TRAVAIL »
(section 13) phase par phase et vérifie que l'application démarre sans erreur à la fin de chaque phase.

---

## 1. Nom et objectif commercial de l'application

**Nom : BETHEL Terrain**, pour l'entreprise BETHEL PERFORMANCES (formation et conseil, Brazzaville et
Pointe-Noire, Congo).

**Objectif commercial :**
- piloter les équipes commerciales qui prospectent sur le terrain ;
- prouver et mesurer les visites : qui est allé chez quelle entreprise, quand, combien de temps ;
- ne perdre aucune information de prospection (personnes rencontrées, besoins, relances) ;
- cartographier le portefeuille de prospects et de clients ;
- suivre le pipeline commercial jusqu'à la signature.

**Principe clé :** en arrivant chez une entreprise, le commercial appuie sur un seul bouton.
L'application relève sa position GPS, reconnaît ou propose l'entreprise, et **remplit automatiquement
la fiche de prospection** (entreprise, adresse, coordonnées, date et heure d'arrivée). Le commercial
n'ajoute que les personnes rencontrées (« j'ai rencontré X, Y, Z »), le résultat et le compte rendu.

## 2. Utilisateurs concernés

| Rôle | Qui | Ce qu'il fait |
|---|---|---|
| `commercial` | Commerciaux terrain et téléprospecteurs | Visites géolocalisées, fiches de prospection, CRM, téléprospection, relances. Ne voit que ses propres activités. |
| `manager` (administrateur) | Responsable intelligence et développement commercial | Tableau de bord, carte, suivi en direct, toutes les données, gestion des comptes, exports. |

Les clients et prospects **n'ont pas accès** à l'application : ce sont des données du CRM.

## 3. Fonctionnalités principales

**Visite terrain géolocalisée**
- Bouton « Je suis chez un client » : `navigator.geolocation.watchPosition` en haute précision ; garder
  la meilleure mesure ; arrêter dès que la précision est ≤ 25 m ou après 12 s ; afficher « ± N m ».
- Proposer, dans l'ordre : les entreprises du CRM à moins de 400 m (avec la distance), les commerces
  et bureaux détectés autour via OpenStreetMap, puis « Nouvelle entreprise ».
- Créer une visite `en_cours` avec position, précision, adresse et heure d'arrivée, puis ouvrir la
  fiche pré-remplie. « Clôturer la visite » enregistre l'heure de fin (durée calculée).
- Message clair si le GPS est refusé, avec possibilité de continuer sans GPS.

**Automatismes à l'enregistrement d'une activité** (dans une transaction)
1. L'identifiant est généré par le téléphone (UUID) : l'enregistrement est un « upsert » idempotent
   (renvoyer deux fois la même activité ne crée pas de doublon).
2. Si `nouvelle_entreprise` est fournie, créer l'entreprise avec les coordonnées de la visite.
3. Un commercial n'a qu'une visite `en_cours` : en démarrer une clôture les autres.
4. La première visite **géolocalise l'entreprise** (lat, lng, adresse si vides).
5. Les personnes rencontrées sont **ajoutées aux contacts** de l'entreprise (sans doublon de nom ;
   compléter fonction, téléphone, e-mail manquants).
6. Le résultat fait **avancer le pipeline**, jamais reculer : intéressé → qualifié,
   devis → proposition, signé → client (une entreprise « perdue » peut repartir).

**CRM**
- Entreprises : recherche, filtres par statut, fiche (contacts, historique, statut, potentiel en FCFA,
  commercial responsable), appel direct (`tel:`), itinéraire (lien Google Maps).
- Contacts par entreprise.
- Téléprospection : activités appel, e-mail, RDV, note (même fiche, sans GPS).
- Relances : date de relance et prochaine action ; listes en retard / aujourd'hui / à venir ;
  « Marquer faite ».

**Pilotage (responsable)**
- Suivi en direct : qui est en visite, chez qui, depuis combien de minutes ; dernière position connue.
- Carte : tous les passages, trajet de chaque commercial jour par jour, entreprises colorées par statut.
- Indicateurs, performance par commercial, pipeline, résultats, visites par ville.
- Gestion de l'équipe et exports.

**Hors ligne**
- Lectures mises en cache (`localStorage`) et servies sans réseau.
- Écritures placées dans une **file d'attente** locale, envoyées dans l'ordre au retour du réseau
  (événement `online` + toutes les 30 s). Une visite créée hors ligne s'ouvre et se modifie normalement.
- Bandeau « Hors ligne – N élément(s) en attente » puis « Synchronisé ».

## 4. Plateforme

- **Application web unique**, deux interfaces :
  - `/app/` : **mobile** (téléphone Android/iPhone), en **PWA installable** (manifest + service worker,
    « Ajouter à l'écran d'accueil »), sans passer par les stores ;
  - `/dashboard/` : **ordinateur** (utilisable aussi sur tablette).
- Mise en ligne gratuite : **Render** (application, HTTPS automatique) + **Turso** (base de données).
- Lancement local sous Windows par double-clic sur `Lancer.bat`.

## 5. Stack souhaitée

- Serveur : **Node.js 22+**, module natif `node:http` (pas d'Express), CommonJS.
  Une seule dépendance npm : `@libsql/client`.
- Front-end : **HTML + CSS + JavaScript sans framework** et sans étape de compilation ; navigation
  par hash (`#/...`).
- Cartes : **Leaflet 1.9.4** copié localement dans `public/vendor/leaflet/` (pas de CDN), fonds
  OpenStreetMap.
- Géographie : **Nominatim** (adresse à partir des coordonnées) et **Overpass API** (lieux nommés à
  moins de 150 m), appelés côté serveur avec un `User-Agent` explicite, des délais de 6 à 9 s et un
  cache en mémoire. Si OSM ne répond pas, renvoyer quand même le résultat du CRM (`disponible: false`).

Structure des fichiers :
```
bethel-terrain/
  package.json          "start": "node server.js", "demo": "node demo.js"
  db.js                 connexion libSQL, schéma, hachage des mots de passe, distance GPS
  server.js             API JSON + fichiers statiques
  demo.js               données de démonstration
  Lancer.bat            lanceur Windows
  README.md
  public/
    index.html          connexion
    commun/api.js       client API partagé + file d'attente hors ligne
    commun/style.css    styles partagés
    logo.png, icones/   icônes 192, 512, apple-touch-icon, favicon
    app/                index.html, app.css, app.js, manifest.webmanifest, sw.js
    dashboard/          index.html, dashboard.css, dashboard.js
    vendor/leaflet/
render.yaml             (racine du dépôt)
```

## 6. Base de données

**SQLite via libSQL** :
- en ligne : **Turso** si `TURSO_DATABASE_URL` est définie (avec `TURSO_AUTH_TOKEN`) ;
- en local : fichier `donnees/terrain.db` (`url: 'file:...'`).

Le module `db.js` expose des fonctions asynchrones : `db.get(sql, ...args)`, `db.all(...)`,
`db.run(...)`, `db.lot([[sql, ...args], ...])` (lot d'écritures) et
`db.transaction(async (q) => ...)`. Convertir `undefined` en `null`. Requêtes toujours paramétrées.

Schéma (créé au démarrage avec `CREATE TABLE IF NOT EXISTS`, dates en ISO 8601) :
- `utilisateurs` : id, nom, email (unique, insensible à la casse), telephone, role
  (`commercial` | `manager`), zone, mot_de_passe, actif (0/1), cree_le.
- `sessions` : jeton, utilisateur_id, expire_le.
- `entreprises` : id, nom, secteur, adresse, ville, lat, lng, telephone, email, statut
  (`prospect` | `qualifie` | `proposition` | `client` | `perdu`), potentiel, source, responsable_id,
  notes, cree_par, cree_le, maj_le.
- `contacts` : id, entreprise_id, nom, fonction, telephone, email, notes, cree_le.
- `activites` : id, type (`visite` | `appel` | `email` | `rdv` | `note`), utilisateur_id,
  entreprise_id, debut, fin, lat, lng, precision_m, adresse, personnes (JSON : liste de
  {nom, fonction, telephone, email}), objet, resultat (`interesse` | `a_relancer` | `pas_interesse` |
  `devis` | `signe` | `injoignable`), prochaine_action, date_relance (AAAA-MM-JJ), relance_faite,
  notes, statut (`en_cours` | `terminee`), cree_le, maj_le.
- Index : activites(debut), activites(utilisateur_id, debut), activites(entreprise_id), entreprises(nom).
- Supprimer une entreprise : détacher ses activités et supprimer ses contacts explicitement.

## 7. Langues

- **Français uniquement** : interface, messages d'erreur, noms de variables et commentaires du code,
  README.
- Formats locaux : dates `fr-FR`, fuseau `Africa/Brazzaville`, montants en **FCFA** avec séparateur
  de milliers, téléphones au format `+242 …`.

## 8. Identité visuelle

- Couleurs : **orange `#CC6600`** (couleur principale, boutons d'action) et **vert `#2A7B22`**
  (succès, « en visite »). Rouge pour les retards, gris pour les éléments inactifs.
- Logo BETHEL PERFORMANCES (`public/logo.png`) sur la connexion et en en-tête ; icônes PWA générées
  à partir du logo.
- Statuts colorés de façon constante partout : prospect, qualifié, proposition, client, perdu.
- Mode sombre automatique (`prefers-color-scheme`), couleurs définies en variables CSS.
- Mobile : gros boutons utilisables d'une main, barre de navigation en bas, gros bouton central
  orange « Je suis chez un client ».
- Ton : simple, direct, professionnel et chaleureux (« Bonjour Jordy », « Visite enregistrée »).
  Pas de jargon technique ; messages d'erreur qui disent quoi faire.

## 9. Authentification

- **Comptes avec rôles** (`commercial`, `manager`), email + mot de passe. **Pas de connexion sociale
  ni d'inscription libre** : seul le responsable crée les comptes.
- Mots de passe hachés avec `crypto.scrypt` (sel aléatoire, format `sel:hash`, comparaison
  `timingSafeEqual`) ; 8 caractères minimum.
- Jeton de session aléatoire (32 octets hex), valable 60 jours, envoyé dans
  `Authorization: Bearer <jeton>`.
- 10 échecs de connexion par IP → blocage 15 minutes.
- Premier démarrage (base vide) : créer le compte responsable `ADMIN_EMAIL` / `ADMIN_MDP`
  (défaut `admin@bethel.local` / `changez-moi`).
- Après connexion : manager → `/dashboard/`, commercial → `/app/`.
- Désactiver un compte ou changer son mot de passe supprime ses sessions. On ne peut pas se
  désactiver soi-même.
- Contrôle côté serveur : un commercial ne lit et ne modifie que ses activités ; tableau de bord,
  équipe et exports réservés au manager (403 sinon).

## 10. Écrans prioritaires

**Application des commerciaux (`/app/`)**
1. **Connexion** (commune aux deux interfaces).
2. **Accueil** : bonjour + date, compteurs du jour, visite en cours (« Reprendre »), relances du
   jour et en retard, dernières activités, raccourcis Appel / E-mail / RDV / Note.
3. **Je suis chez un client** (`#/visite`) : position et précision, mini-carte, choix de l'entreprise.
4. **Fiche de prospection** (`#/activite/:id`) : en-tête pré-rempli et chronomètre, personnes
   rencontrées (lignes ajoutables, suggestions depuis les contacts), objet, résultat en boutons,
   compte rendu, prochaine action, date de relance (raccourcis +2 j, +1 sem.), « Enregistrer »,
   « Clôturer la visite ».
5. **Entreprises** : liste filtrable, fiche détaillée, formulaire de création et de modification.
6. **Relances**.
7. **Profil** : changer le mot de passe, état de la synchronisation, information sur le GPS,
   déconnexion.

**Tableau de bord (`/dashboard/`)** — menu latéral, filtres de période (aujourd'hui, hier, 7 jours,
30 jours, ce mois, dates libres) et de commercial, actualisation toutes les 30 s.
1. **Aperçu** : KPI (visites, durée moyenne, appels + e-mails, RDV, nouvelles entreprises, devis,
   signatures, relances en retard, commerciaux sur le terrain) ; carte des commerciaux (vert pulsé =
   en visite, gris = dernière position) ; liste « En direct » ; tableau de performance par commercial ;
   barres du pipeline (montants FCFA), des résultats et des visites par ville.
2. **Carte** : passages de la période, trajets par commercial et par jour (polylignes numérotées, une
   couleur par commercial, légende), calque des entreprises par statut, liste cliquable.
3. **Activités** : tableau filtrable, détail dans un panneau (personnes, compte rendu, mini-carte).
4. **Entreprises** : tableau, fiche, changement de statut et de responsable.
5. **Équipe** : comptes, « Ajouter un commercial », réinitialiser le mot de passe, activer/désactiver.

Points techniques des cartes : sérialiser les rendus (chaîne de promesses) pour qu'une actualisation
ne détruise pas une carte en cours de dessin ; `fitBounds(..., { animate: false })` ;
`invalidateSize()` après affichage.

API JSON (préfixe `/api`) :
`POST /connexion`, `POST /deconnexion`, `GET /moi`, `PUT /moi/mot-de-passe` ;
`GET|POST /entreprises`, `GET|PUT|DELETE /entreprises/:id` ; `POST /contacts`,
`PUT|DELETE /contacts/:id` ; `GET /autour?lat=&lng=` ;
`GET /activites?debut=&fin=&utilisateur_id=&type=`, `GET /activites/en-cours`,
`GET|PUT|DELETE /activites/:id`, `POST /activites` ; `GET /relances` ;
`GET /tableau-de-bord?debut=&fin=&utilisateur_id=` ; `GET|POST /utilisateurs`,
`PUT /utilisateurs/:id` ; `GET /export/activites.csv`, `GET /export/entreprises.csv`.

## 11. Contraintes techniques et réglementaires

- **HTTPS obligatoire** en production : les téléphones refusent le GPS sans HTTPS (Render le fournit).
- **Vie privée des salariés** : la position est relevée **uniquement au démarrage d'une visite**,
  jamais en continu ni en arrière-plan. L'expliquer dans le Profil et le README, et recommander
  d'en informer l'équipe.
- Réseau mobile instable au Congo : l'application doit fonctionner **hors ligne** et rester légère
  (pas de framework lourd, pas de CDN).
- Service worker « réseau d'abord, cache sinon » ; ne jamais mettre `/api/` en cache.
- Sécurité : valider et tronquer toutes les entrées, requêtes paramétrées, corps JSON limité à 2 Mo,
  protection contre la traversée de répertoires, aucun secret dans le code.
- Services OpenStreetMap : respecter leurs conditions (User-Agent identifiable, cache, pas
  d'appels en masse).
- Hébergement gratuit : Render s'endort après 15 min d'inactivité ; les données sont dans Turso et
  ne doivent jamais dépendre du disque du serveur.

## 12. Ce que l'application doit produire

- **Fiches de prospection** complètes et horodatées, avec coordonnées GPS et précision.
- **Exports CSV** (pour Excel et **Power BI**) : séparateur `;`, UTF-8 avec BOM, en-têtes en français :
  - activités de la période (date, durée, commercial, entreprise, ville, adresse, latitude,
    longitude, précision, personnes rencontrées, objet, résultat, prochaine action, relance, notes) ;
  - entreprises (statut, potentiel, coordonnées, responsable, contacts, nombre d'activités,
    dernière activité).
- **Notifications dans l'application** : relances en retard (rouge) et du jour sur l'accueil et
  l'écran Relances, compteur dans la navigation, bandeau de synchronisation hors ligne.
- **Carte** des visites et du portefeuille.
- **Données de démonstration** (`npm run demo`, efface la base) : responsable `manager@demo.cg` ;
  commerciaux `christelle@demo.cg`, `jordy@demo.cg`, `patricia@demo.cg` (Brazzaville),
  `herve@demo.cg` (Pointe-Noire) ; mot de passe `demo1234` ; 24 entreprises **fictives** dans des
  quartiers réels (Brazzaville : Centre-ville, Poto-Poto, Bacongo, Moungali, Ouenzé, Talangaï,
  Plateau des 15 ans, Mpila ; Pointe-Noire : Centre-ville, Loandjili, Tié-Tié, Mpita) ; 14 jours de
  visites et de téléprospection ; 3 commerciaux en visite en ce moment ; écritures envoyées en un
  seul `db.lot(...)`.
- **Fichiers de déploiement** :
  - `Lancer.bat` (CRLF) : vérifie Node (sinon message vers nodejs.org), `npm install` la première
    fois, `npm run demo` si la base n'existe pas, ouvre `http://localhost:3000` après 4 s, puis
    `npm start` ;
  - `render.yaml` : service web Node, plan `free`, `rootDir: bethel-terrain`,
    `buildCommand: npm ci`, `startCommand: npm start`, `NODE_VERSION=22`, variables
    `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ADMIN_EMAIL`, `ADMIN_MDP` en `sync: false` ;
  - `.gitignore` : `node_modules/`, `donnees/`, `*.db` ;
  - `README.md` en français pour une personne non technique (fonctionnalités, confidentialité,
    lancement local, mise en ligne Turso + Render pas à pas, installation sur téléphone, sauvegarde).
- Pas de factures ni de PDF dans cette version.

## 13. Plan de travail

1. `package.json`, `db.js`, `server.js` (connexion, sessions, fichiers statiques).
   Vérifier : `npm install`, `npm start`, la page de connexion s'affiche.
2. Toutes les routes de l'API et les règles métier. Vérifier avec `curl` : connexion ; visite avec
   nouvelle entreprise ; renvoi du même id = pas de doublon ; clôture avec personnes et résultat
   « devis » → contact créé et entreprise en « proposition » ; commercial refusé (403) sur le tableau
   de bord.
3. `demo.js`, `commun/api.js`, `commun/style.css`, `index.html`.
4. Application des commerciaux complète (écrans, GPS, hors ligne, PWA).
5. Tableau de bord complet (écrans et cartes).
6. `Lancer.bat`, `render.yaml`, `.gitignore`, `README.md`.
7. Test final : `npm run demo`, `npm start`, parcourir chaque écran avec les comptes de démo, simuler
   une visite hors ligne puis le retour du réseau, corriger toute erreur de la console. Terminer par
   un récapitulatif de ce qui a été créé et des commandes pour lancer l'application.
