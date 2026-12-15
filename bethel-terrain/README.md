# BETHEL Terrain — prospection géolocalisée, CRM et pilotage commercial

Une seule application web, deux usages :

| Qui | Adresse | Sur quel appareil |
|---|---|---|
| **Commerciaux** | `/app/` | Téléphone (installable comme une application, sans Play Store / App Store) |
| **Responsable** | `/dashboard/` | Ordinateur (fonctionne aussi sur tablette) |

## Ce que fait l'application

### Côté commercial (téléphone)
1. **« Je suis chez un client »** : un appui → le GPS prend la position (précision affichée), l'application propose
   - les entreprises **déjà dans le CRM** à moins de 400 m,
   - les **commerces / bureaux détectés autour** (OpenStreetMap),
   - ou la saisie d'une nouvelle entreprise.
2. La **fiche de prospection est pré-remplie** : entreprise, adresse, coordonnées GPS, date et heure d'arrivée. Le commercial ajoute les personnes rencontrées (nom, fonction, téléphone), l'objet, le résultat, le compte rendu et la date de relance, puis **clôture la visite** (la durée est calculée).
3. Automatismes :
   - la première visite **géolocalise l'entreprise** dans le CRM ;
   - les personnes rencontrées sont **ajoutées aux contacts** de l'entreprise ;
   - le résultat fait **avancer le pipeline** (intéressé → qualifié, devis → proposition, signé → client).
4. **CRM** : liste et fiches entreprises (contacts, historique, appeler, itinéraire), **téléprospection** (appels, e-mails, RDV, notes), **relances** avec rappels en retard.
5. **Hors ligne** : sans réseau, tout est enregistré sur le téléphone et envoyé automatiquement au retour du réseau.

### Côté responsable (tableau de bord)
- **En direct** : qui est en visite, chez qui, depuis quand ; dernier passage de chacun.
- **Carte & itinéraires** : tous les passages de la période, le trajet de chaque commercial jour par jour, et en option toutes les entreprises du CRM colorées par statut (cartographie du portefeuille).
- **KPI** : visites, durée moyenne, appels, RDV, nouveaux prospects, devis, signatures, relances en retard ; performance par commercial ; pipeline (en FCFA) ; résultats ; visites par ville.
- **Activités** et **Entreprises** : tableaux filtrables, fiches détaillées, changement de statut et de commercial responsable.
- **Équipe** : création des comptes, réinitialisation des mots de passe, désactivation.
- **Exports CSV** (Excel / **Power BI**) : activités de la période (avec latitude/longitude) et entreprises.

Filtres : période (aujourd'hui, hier, 7 j, 30 j, mois, dates libres) et commercial. Actualisation automatique toutes les 30 s.

## Confidentialité
La position n'est relevée **qu'au moment où le commercial démarre une visite** — aucun suivi GPS en continu.
Informez l'équipe de ce fonctionnement (transparence vis-à-vis des salariés).

## Lancer l'application

Prérequis : **Node.js 22 ou plus récent**.

```bash
cd bethel-terrain
npm install    # une seule dépendance : le client de base de données libSQL/Turso
npm run demo   # facultatif : données fictives (EFFACE la base)
npm start      # http://localhost:3000
```

Comptes de démonstration (mot de passe `demo1234`) : `manager@demo.cg` (responsable),
`christelle@demo.cg`, `jordy@demo.cg`, `patricia@demo.cg`, `herve@demo.cg` (commerciaux).

Sans `npm run demo`, un compte responsable est créé au premier démarrage :
`admin@bethel.local` / `changez-moi` (ou `ADMIN_EMAIL` / `ADMIN_MDP` si définies). Changez ce mot de passe.

### Variables d'environnement

| Variable | Rôle |
|---|---|
| `TURSO_DATABASE_URL` | Adresse de la base Turso (`libsql://….turso.io`). Absente → fichier local. |
| `TURSO_AUTH_TOKEN` | Jeton d'accès à la base Turso. |
| `DB_PATH` | Fichier local si pas de Turso (défaut `donnees/terrain.db`). |
| `ADMIN_EMAIL`, `ADMIN_MDP` | Premier compte responsable (créé seulement si la base est vide). |
| `PORT` | Port HTTP (3000 par défaut ; fourni automatiquement par Render). |

## Mise en production gratuite : Render + Turso

La géolocalisation des téléphones **exige HTTPS** : Render le fournit automatiquement.

1. **Turso** (base de données) : créer une base, puis récupérer son adresse (`libsql://…`) et un jeton.
2. **Render** (application) : « New → Blueprint », choisir ce dépôt GitHub. Le fichier `render.yaml`
   à la racine configure tout (dossier `bethel-terrain`, offre gratuite). Saisir les 4 variables
   `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ADMIN_EMAIL`, `ADMIN_MDP`.
3. Ouvrir l'adresse `https://….onrender.com`, se connecter avec le compte responsable, créer les comptes des commerciaux.

Limites de l'offre gratuite : l'application **s'endort après 15 min sans visite** et met environ
1 minute à se réveiller ; les données, elles, sont chez Turso et ne sont jamais perdues.
Pour supprimer l'attente : passer le service Render en offre payante (aucun changement de code).

**Sauvegarde** : Turso propose une restauration à un instant passé ; exporter aussi régulièrement
les CSV depuis le tableau de bord.

Puis, sur chaque téléphone : ouvrir l'adresse, se connecter, et « Ajouter à l'écran d'accueil ».

## Structure

```
server.js             API + serveur de fichiers (Node)
db.js                 Base Turso / SQLite (libSQL), schéma, mots de passe (scrypt)
demo.js               Données de démonstration
public/index.html     Connexion
public/app/           Application mobile (PWA : manifest, service worker hors ligne)
public/dashboard/     Tableau de bord du responsable
public/commun/        Styles, client API (file d'envoi hors ligne), logo
public/vendor/leaflet Bibliothèque de cartes (Leaflet 1.9.4, licence BSD)
```

Fonds de carte et détection des lieux : © contributeurs OpenStreetMap (Nominatim / Overpass, usage modéré).
Pour un volume important, prévoir un fournisseur de tuiles dédié (MapTiler, Stadia…).
