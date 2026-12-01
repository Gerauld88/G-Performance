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

Prérequis : **Node.js 22.13 ou plus récent**. Aucune dépendance à installer (base SQLite intégrée à Node).

```bash
cd bethel-terrain
npm run demo   # facultatif : données fictives (EFFACE la base)
npm start      # http://localhost:3000
```

Comptes de démonstration (mot de passe `demo1234`) : `manager@demo.cg` (responsable),
`christelle@demo.cg`, `jordy@demo.cg`, `patricia@demo.cg`, `herve@demo.cg` (commerciaux).

Sans `npm run demo`, un compte responsable est créé au premier démarrage :
`admin@bethel.local` / `changez-moi` (ou `ADMIN_EMAIL` / `ADMIN_MDP` si définies). Changez ce mot de passe.

Variables d'environnement : `PORT` (3000 par défaut), `DB_PATH` (par défaut `donnees/terrain.db`).

## Mise en production

La géolocalisation des téléphones **exige HTTPS**. Options simples :

- **VPS** (OVH, Hetzner, DigitalOcean… ~5 €/mois) : Node 22 + `npm start` lancé par `pm2` ou systemd, derrière **Caddy** (certificat HTTPS automatique) :
  ```
  terrain.votre-domaine.com {
      reverse_proxy localhost:3000
  }
  ```
- **Railway / Render / Fly.io** : déployer le dossier `bethel-terrain`, commande `npm start`, et **monter un volume persistant** sur le dossier de la base (`DB_PATH=/data/terrain.db`), sinon les données sont perdues à chaque redéploiement.

**Sauvegarde** : copier régulièrement le fichier `terrain.db` (par exemple chaque nuit).

Puis, sur chaque téléphone : ouvrir `https://terrain.votre-domaine.com`, se connecter, et « Ajouter à l'écran d'accueil ».

## Structure

```
server.js             API + serveur de fichiers (Node, sans dépendance)
db.js                 Schéma SQLite, mots de passe (scrypt), outils
demo.js               Données de démonstration
public/index.html     Connexion
public/app/           Application mobile (PWA : manifest, service worker hors ligne)
public/dashboard/     Tableau de bord du responsable
public/commun/        Styles, client API (file d'envoi hors ligne), logo
public/vendor/leaflet Bibliothèque de cartes (Leaflet 1.9.4, licence BSD)
```

Fonds de carte et détection des lieux : © contributeurs OpenStreetMap (Nominatim / Overpass, usage modéré).
Pour un volume important, prévoir un fournisseur de tuiles dédié (MapTiler, Stadia…).
