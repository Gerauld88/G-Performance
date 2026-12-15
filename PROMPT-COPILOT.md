# Prompt pour GitHub Copilot (VS Code, mode Agent)

> Mode d'emploi : dans VS Code, ouvrez un dossier vide, ouvrez Copilot Chat, choisissez le mode **Agent**,
> puis collez tout le texte ci-dessous (à partir de « RÔLE »). Si Copilot s'arrête avant la fin,
> écrivez simplement : « Continue avec la phase suivante ».

---

RÔLE
Tu es un développeur full-stack senior. Tu vas créer, du début à la fin, une application complète et
fonctionnelle appelée **BETHEL Terrain**, pour l'entreprise BETHEL PERFORMANCES (Brazzaville et
Pointe-Noire, Congo). Toute l'interface et tous les messages sont en **français**. Tu crées toi-même
tous les fichiers, tu installes les dépendances, tu lances l'application et tu corriges les erreurs
jusqu'à ce que tout fonctionne. Travaille phase par phase (voir « PLAN DE TRAVAIL ») et, à la fin de
chaque phase, vérifie que l'application démarre sans erreur avant de passer à la suivante.

OBJECTIF
Une seule application web avec deux usages :
1. **Application des commerciaux** (téléphone, adresse `/app/`) : quand un commercial arrive chez une
   entreprise, il appuie sur un bouton « Je suis chez un client ». L'application relève sa position GPS,
   lui propose l'entreprise correspondante, et **pré-remplit la fiche de prospection** (entreprise,
   adresse, coordonnées, date et heure d'arrivée). Il ajoute les personnes rencontrées (« j'ai rencontré
   X, Y, Z »), le résultat et le compte rendu. La même application sert de **CRM** : fiches
   entreprises, contacts, téléprospection (appels, e-mails, rendez-vous), relances.
2. **Tableau de bord du responsable** (ordinateur, adresse `/dashboard/`) : savoir en direct quel
   commercial est chez quelle entreprise, voir sur une **carte** tous les passages et les trajets,
   suivre les indicateurs et gérer l'équipe.

CONTRAINTES TECHNIQUES
- Serveur : **Node.js 22+**, module `node:http` (pas d'Express), CommonJS, une seule dépendance :
  `@libsql/client`.
- Base de données : **libSQL**. Si la variable `TURSO_DATABASE_URL` existe → base Turso en ligne
  (avec `TURSO_AUTH_TOKEN`), sinon fichier local `donnees/terrain.db` (`url: 'file:...'`).
  Toutes les requêtes sont asynchrones. Écris un petit module `db.js` qui expose
  `db.get(sql, ...args)`, `db.all(...)`, `db.run(...)`, `db.lot([[sql, ...args], ...])` (batch),
  et `db.transaction(async (q) => ...)`. Convertis `undefined` en `null` dans les paramètres.
- Front-end : **HTML + CSS + JavaScript sans framework**, sans étape de compilation.
  Navigation par hash (`#/...`).
- Cartes : **Leaflet 1.9.4** copié localement dans `public/vendor/leaflet/` (pas de CDN), fonds de
  carte OpenStreetMap.
- L'application des commerciaux est une **PWA** installable (manifest + service worker) et fonctionne
  **hors ligne**.
- Mots de passe hachés avec `crypto.scrypt` (sel aléatoire, format `sel:hash`, comparaison avec
  `timingSafeEqual`). Identifiants : `crypto.randomUUID()`.
- Couleurs de la marque : orange `#CC6600`, vert `#2A7B22`. Prévoir un mode sombre automatique.
- Code propre, commenté en français, noms de variables en français.

STRUCTURE DES FICHIERS
```
bethel-terrain/
  package.json          scripts : "start": "node server.js", "demo": "node demo.js"
  db.js                 connexion libSQL, schéma, outils (hachage, distance GPS)
  server.js             API JSON + service des fichiers statiques
  demo.js               données fictives de démonstration
  Lancer.bat            lanceur Windows en double-clic
  README.md             guide en français
  public/
    index.html          page de connexion
    commun/api.js       client API partagé (+ file d'attente hors ligne)
    commun/style.css    styles partagés
    logo.png, icones/   icônes 192, 512, apple-touch-icon, favicon
    app/                application mobile : index.html, app.css, app.js, manifest.webmanifest, sw.js
    dashboard/          tableau de bord : index.html, dashboard.css, dashboard.js
    vendor/leaflet/     leaflet.js, leaflet.css, images/
render.yaml             (à la racine du dépôt) déploiement Render
```

SCHÉMA DE LA BASE (créé automatiquement au démarrage, `CREATE TABLE IF NOT EXISTS`)
- `utilisateurs` : id, nom, email (unique, insensible à la casse), telephone, role
  (`commercial` | `manager`), zone, mot_de_passe, actif (0/1), cree_le.
- `sessions` : jeton, utilisateur_id, expire_le (60 jours).
- `entreprises` : id, nom, secteur, adresse, ville, lat, lng, telephone, email, statut
  (`prospect` | `qualifie` | `proposition` | `client` | `perdu`), potentiel (FCFA), source,
  responsable_id, notes, cree_par, cree_le, maj_le.
- `contacts` : id, entreprise_id, nom, fonction, telephone, email, notes, cree_le.
- `activites` : id, type (`visite` | `appel` | `email` | `rdv` | `note`), utilisateur_id,
  entreprise_id, debut, fin, lat, lng, precision_m, adresse, personnes (JSON : liste de
  {nom, fonction, telephone, email}), objet, resultat (`interesse` | `a_relancer` | `pas_interesse` |
  `devis` | `signe` | `injoignable`), prochaine_action, date_relance (AAAA-MM-JJ), relance_faite (0/1),
  notes, statut (`en_cours` | `terminee`), cree_le, maj_le.
- Index sur activites(debut), activites(utilisateur_id, debut), activites(entreprise_id), entreprises(nom).
- Dates stockées en ISO 8601.

AUTHENTIFICATION ET SÉCURITÉ
- Connexion par email + mot de passe → jeton aléatoire (32 octets hex) envoyé ensuite dans
  `Authorization: Bearer <jeton>`.
- Au tout premier démarrage (base vide), créer un compte responsable avec `ADMIN_EMAIL` / `ADMIN_MDP`
  (par défaut `admin@bethel.local` / `changez-moi`) et l'afficher dans la console.
- Il n'y a **pas d'inscription libre** : seul le responsable crée les comptes des commerciaux.
- Limiter les tentatives de connexion : 10 échecs par IP → blocage 15 minutes.
- Un commercial ne voit et ne modifie que ses propres activités ; le responsable voit tout.
  Routes du tableau de bord, de l'équipe et des exports réservées au rôle `manager` (403 sinon).
- Valider et tronquer toutes les entrées ; requêtes SQL toujours paramétrées ; corps JSON limité à 2 Mo ;
  protection contre la traversée de répertoires pour les fichiers statiques.
- Après connexion : un manager est redirigé vers `/dashboard/`, un commercial vers `/app/`.

API (JSON, préfixe `/api`)
- `POST /connexion`, `POST /deconnexion`, `GET /moi`, `PUT /moi/mot-de-passe`.
- `GET /entreprises?q=&statut=` (avec nom du responsable, date de dernière activité, nombre
  d'activités), `GET /entreprises/:id` (avec contacts et historique d'activités), `POST /entreprises`,
  `PUT /entreprises/:id`, `DELETE /entreprises/:id` (manager ; détacher les activités et supprimer
  les contacts explicitement).
- `POST /contacts`, `PUT /contacts/:id`, `DELETE /contacts/:id`.
- `GET /autour?lat=&lng=` : renvoie
  (a) les entreprises du CRM à moins de 400 m triées par distance (calcul haversine) ;
  (b) l'adresse via Nominatim (reverse geocoding) ;
  (c) les commerces et bureaux nommés à moins de 150 m via l'API Overpass d'OpenStreetMap, sans ceux
  déjà dans le CRM.
  Mettre un `User-Agent` explicite, des délais d'attente de 6 à 9 s et un cache en mémoire. Si OSM ne
  répond pas, renvoyer quand même le résultat du CRM avec `disponible: false`.
- `GET /activites?debut=&fin=&utilisateur_id=&type=`, `GET /activites/en-cours` (visite en cours du
  commercial connecté), `GET /activites/:id`, `POST /activites`, `PUT /activites/:id`,
  `DELETE /activites/:id`.
- `GET /relances` : activités avec date de relance non faites, triées par date.
- `GET /tableau-de-bord?debut=&fin=&utilisateur_id=` (manager) :
  - KPI : visites, appels + e-mails, RDV, nouvelles entreprises, devis, signatures, relances en
    retard, nombre de commerciaux sur le terrain (visite en cours depuis moins de 12 h), durée moyenne
    des visites (entre 1 et 480 min) ;
  - par commercial : stats de la période, visite en cours, dernière position connue, dernière activité ;
  - pipeline (nombre et potentiel par statut), répartition des résultats, visites par ville.
- `GET/POST/PUT /utilisateurs` (manager) : créer un commercial (mot de passe de 8 caractères minimum),
  modifier, réinitialiser le mot de passe, désactiver. On ne peut pas se désactiver soi-même.
  Désactiver ou changer le mot de passe supprime les sessions de l'utilisateur.
- `GET /export/activites.csv` et `GET /export/entreprises.csv` (manager) : séparateur `;`,
  encodage UTF-8 avec BOM (lisible par Excel et Power BI), en-têtes en français, latitude et longitude
  incluses.

RÈGLES MÉTIER DE L'ENREGISTREMENT D'UNE ACTIVITÉ (dans une transaction)
1. L'identifiant est fourni par le téléphone (UUID) → l'enregistrement est un « upsert » idempotent :
   renvoyer deux fois la même activité ne crée pas de doublon (indispensable pour le hors-ligne).
2. Si le corps contient `nouvelle_entreprise`, créer l'entreprise (avec l'id fourni) avant l'activité,
   en reprenant les coordonnées et l'adresse de la visite.
3. Un commercial n'a qu'une seule visite `en_cours` : démarrer une visite clôture les autres.
4. Clôturer une visite sans heure de fin → fin = maintenant (la durée est calculée).
5. La première visite **géolocalise l'entreprise** : remplir lat, lng et adresse si elles sont vides.
6. Les personnes rencontrées sont **ajoutées aux contacts** de l'entreprise (sans doublon sur le nom ;
   compléter fonction, téléphone et e-mail s'ils manquaient).
7. Le résultat fait **avancer le pipeline**, jamais reculer : intéressé → qualifié,
   devis → proposition, signé → client (une entreprise « perdue » peut être relancée).

APPLICATION DES COMMERCIAUX (`/app/`, pensée pour un téléphone, gros boutons, une main)
- Barre de navigation en bas : Accueil, Entreprises, gros bouton central orange « Je suis chez un
  client », Relances, Profil.
- **Accueil** : bonjour + date, compteurs du jour (visites, appels, relances), carte de la visite en
  cours (bouton « Reprendre »), relances du jour et en retard, dernières activités, boutons de
  téléprospection (Appel, E-mail, RDV, Note).
- **Je suis chez un client** (`#/visite`) :
  - `navigator.geolocation.watchPosition` avec haute précision ; garder la meilleure précision ;
    s'arrêter dès que la précision est ≤ 25 m ou après 12 s ; afficher la précision (ex. « ± 12 m ») ;
  - mini-carte Leaflet de la position ;
  - appeler `/api/autour` et proposer, dans l'ordre : les entreprises du CRM proches (avec la
    distance), les lieux détectés par OpenStreetMap, puis « Nouvelle entreprise » (nom, secteur,
    téléphone) ;
  - au choix → créer l'activité `visite` `en_cours` avec position, précision, adresse et heure
    d'arrivée, puis ouvrir la fiche.
  - Messages clairs si le GPS est refusé ou indisponible, avec possibilité de continuer sans GPS.
- **Fiche de prospection** (`#/activite/:id`) : en-tête pré-rempli (entreprise, adresse, heure
  d'arrivée, chronomètre), personnes rencontrées (lignes ajoutables : nom, fonction, téléphone ;
  suggestions depuis les contacts existants), objet, résultat en boutons (Intéressé, À relancer, Devis
  demandé, Signé, Pas intéressé, Injoignable), compte rendu, prochaine action, date de relance
  (raccourcis +2 j, +1 sem.), bouton « Enregistrer » et gros bouton « Clôturer la visite ».
  Même écran pour appel, e-mail, RDV et note (`#/activite/nouvelle?type=appel`), sans GPS.
- **Entreprises** : recherche, filtres par statut (pastilles colorées), liste avec ville et dernière
  activité ; fiche détaillée avec statut modifiable, boutons Appeler (`tel:`), Itinéraire (lien Google
  Maps vers lat/lng), Nouvelle activité, contacts, historique ; formulaire de création et de modification.
- **Relances** : en retard (en rouge), aujourd'hui, à venir ; bouton « Marquer faite ».
- **Profil** : nom, rôle, changer le mot de passe, état de synchronisation, déconnexion.
- **Hors ligne** (dans `commun/api.js`) :
  - les lectures sont mises en cache dans `localStorage` et servies si le réseau manque ;
  - les écritures vont dans une **file d'attente** (`localStorage`), envoyées dans l'ordre au retour
    du réseau (événement `online` + toutes les 30 s) ;
  - les ids étant générés par le téléphone, une visite créée hors ligne s'ouvre et se modifie
    normalement ;
  - un bandeau indique « Hors ligne – N élément(s) en attente » puis « Synchronisé ».
- **Service worker** : mettre en cache l'interface (stratégie « réseau d'abord, cache sinon »), ne
  jamais mettre en cache `/api/`.
- La position n'est relevée **qu'au démarrage d'une visite**, jamais en continu (le dire dans le profil).

TABLEAU DE BORD DU RESPONSABLE (`/dashboard/`, ordinateur)
- Menu latéral : Aperçu, Carte, Activités, Entreprises, Équipe ; en haut, filtres de période
  (Aujourd'hui, Hier, 7 jours, 30 jours, Ce mois, dates libres) et de commercial ; boutons d'export CSV.
  Actualisation automatique toutes les 30 s.
- **Aperçu** : cartes KPI ; carte Leaflet avec la position des commerciaux (marqueur vert pulsé = en
  visite, gris = dernière position) ; liste « En direct » (qui est chez qui, depuis combien de
  minutes) ; tableau de performance par commercial ; barres du pipeline (avec montants en FCFA), des
  résultats et des visites par ville.
- **Carte** : tous les passages de la période ; le **trajet de chaque commercial, jour par jour**
  (polylignes numérotées, une couleur par commercial, légende) ; calque optionnel de toutes les
  entreprises du CRM colorées par statut ; liste des passages cliquable qui centre la carte.
- **Activités** : tableau filtrable (type, commercial, résultat), détail dans un panneau (personnes
  rencontrées, compte rendu, mini-carte).
- **Entreprises** : tableau avec recherche et filtre de statut, fiche détaillée, changement de statut
  et de commercial responsable.
- **Équipe** : liste des comptes ; formulaire « Ajouter un commercial » (nom, e-mail, téléphone,
  zone, mot de passe provisoire, rôle) ; réinitialiser le mot de passe ; activer ou désactiver.
- Important : sérialiser les rendus (une chaîne de promesses) pour éviter qu'une actualisation détruise
  une carte en cours de dessin ; utiliser `fitBounds(..., { animate: false })` ; appeler
  `invalidateSize()` après l'affichage d'une carte.

DONNÉES DE DÉMONSTRATION (`npm run demo`, efface la base)
- Responsable `manager@demo.cg` ; commerciaux `christelle@demo.cg`, `jordy@demo.cg`,
  `patricia@demo.cg` (Brazzaville), `herve@demo.cg` (Pointe-Noire) ; mot de passe `demo1234`.
- 24 entreprises **fictives** réparties dans des quartiers réels (Brazzaville : Centre-ville,
  Poto-Poto, Bacongo, Moungali, Ouenzé, Talangaï, Plateau des 15 ans, Mpila ; Pointe-Noire :
  Centre-ville, Loandjili, Tié-Tié, Mpita) avec des coordonnées GPS plausibles, 1 à 3 contacts chacune.
- 14 jours de visites (2 à 5 par jour, pas le dimanche, à quelques mètres de l'entreprise) et de
  téléprospection l'après-midi ; aujourd'hui, 3 commerciaux sont en visite en ce moment.
- Toutes les écritures envoyées en un seul `db.lot(...)` (rapide même avec Turso en ligne).

LANCEMENT ET DÉPLOIEMENT
- `Lancer.bat` (Windows, fins de ligne CRLF) : vérifie que Node est installé (sinon message vers
  nodejs.org), lance `npm install` la première fois, `npm run demo` si la base n'existe pas, ouvre
  `http://localhost:3000` dans le navigateur après 4 s, puis `npm start`.
- `render.yaml` à la racine : service web Node, plan `free`, `rootDir: bethel-terrain`,
  `buildCommand: npm ci`, `startCommand: npm start`, `NODE_VERSION=22`, et les variables
  `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ADMIN_EMAIL`, `ADMIN_MDP` en `sync: false`
  (jamais de secret dans le code).
- `.gitignore` : `node_modules/`, `donnees/`, `*.db`.
- `README.md` en français, pour une personne non technique : fonctionnalités, confidentialité (GPS
  seulement au démarrage d'une visite), lancement local, mise en ligne gratuite avec Turso + Render
  étape par étape, installation sur téléphone (« Ajouter à l'écran d'accueil »), sauvegarde.
  Rappeler que le GPS des téléphones **exige HTTPS** (fourni par Render).

PLAN DE TRAVAIL (fais-le dans cet ordre, sans t'arrêter entre les phases sauf erreur bloquante)
1. `package.json`, `db.js` (schéma + outils), `server.js` (connexion, sessions, fichiers statiques).
   Vérifier : `npm install` puis `npm start`, la page de connexion s'affiche.
2. Toutes les routes de l'API avec les règles métier. Vérifier chaque route avec des appels `curl`
   (connexion, création d'une visite avec nouvelle entreprise, renvoi du même id = pas de doublon,
   clôture avec personnes et résultat « devis » → contact créé et entreprise en « proposition »,
   commercial refusé sur le tableau de bord avec 403).
3. `demo.js`, puis `commun/api.js`, `commun/style.css`, `index.html`.
4. Application des commerciaux complète (tous les écrans, GPS, hors ligne, PWA).
5. Tableau de bord complet (tous les écrans et cartes).
6. `Lancer.bat`, `render.yaml`, `.gitignore`, `README.md`.
7. Test final : `npm run demo`, `npm start`, parcourir chaque écran avec les comptes de démo,
   simuler une visite hors ligne puis le retour du réseau, corriger toute erreur de la console.
   Termine par un récapitulatif de ce qui a été créé et des commandes pour lancer l'application.
