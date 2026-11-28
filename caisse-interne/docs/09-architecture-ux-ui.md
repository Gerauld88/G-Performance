# 09 — Architecture UX/UI et spécifications pour Figma

| Élément | Valeur |
|---|---|
| Version | **0.2** — Identité visuelle Bethel Performances (couleurs du logo) ; démarrage Figma |
| Références obligatoires | `01-architecture-initiale.md` v0.4 · `02` · `03` · `04` v0.2 · `05` · `06` · `07-cycles-de-vie.md` · `08` |
| Statut | **Proposition à valider** |
| Usage | Référence pour la réalisation des maquettes Figma et du développement front-end. **Ce document ne contient ni code ni maquette.** |

### Légende

| Marqueur | Sens |
|---|---|
| ✅ | Imposé par une règle métier validée (référence entre parenthèses) |
| 🟡 | Proposition UX, à valider |
| ⚠️ | Incohérence ou point d'attention signalé |
| 🔒 | Action ou information soumise à permission (doc 04) |

---

## Sommaire

0. [Incohérences et points d'attention](#0-incohérences-et-points-dattention)
1. [Principes UX directeurs](#1-principes-ux-directeurs)
2. [Organisation générale de l'application](#2-organisation-générale-de-lapplication)
3. [Menu latéral et navigation](#3-menu-latéral-et-navigation)
4. [En-tête et informations de session](#4-en-tête-et-informations-de-session)
5. [Tableau de bord — principes](#5-tableau-de-bord--principes)
6. [Formulaires de saisie](#6-formulaires-de-saisie)
7. [Tableaux de données](#7-tableaux-de-données)
8. [Fenêtres de confirmation](#8-fenêtres-de-confirmation)
9. [Notifications et alertes](#9-notifications-et-alertes)
10. [États des opérations](#10-états-des-opérations)
11. [Impression et consultation des documents](#11-impression-et-consultation-des-documents)
12. [Identité visuelle](#12-identité-visuelle)
13. [Design system — fondations (tokens)](#13-design-system--fondations-tokens)
14. [Design system — composants réutilisables](#14-design-system--composants-réutilisables)
15. [Spécifications des écrans](#15-spécifications-des-écrans)
16. [Écrans complémentaires](#16-écrans-complémentaires)
17. [Organisation du fichier Figma et prototypage](#17-organisation-du-fichier-figma-et-prototypage)
18. [Accessibilité et rédaction](#18-accessibilité-et-rédaction)
19. [Points à valider](#19-points-à-valider)

---

## 0. Incohérences et points d'attention

| # | Constat | Proposition |
|---|---|---|
| ✅ UX-01 | **Numérotation** : le nom demandé `07-architecture-ux-ui.md` reprenait le numéro du document existant `07-cycles-de-vie.md` | Document numéroté **09** (décision de l'utilisateur) |
| ⚠️ UX-02 | L'écran « **Restitutions et remboursements** » regroupe deux opérations de **sens opposés** (entrée / sortie, D-02) | Un seul point d'entrée, mais **deux onglets clairement séparés**, chacun marqué d'un indicateur de sens. Aucun formulaire commun |
| ⚠️ UX-03 | L'écran « **Annulations et corrections** » ne doit proposer **aucune modification** d'une opération comptabilisée (J-03) | « Corriger » = assistant **annulation + ressaisie** liées (RG-34). Aucun bouton « Modifier » ni « Supprimer » sur un objet comptabilisé |
| ⚠️ UX-04 | La liste des 16 écrans ne cite pas : **file d'approbation**, **dérogations**, **passation de caisse**, **clôture périodique**, **comptage inopiné**, **tiers**, **centre de notifications**, **vérification d'une pièce (QR)**, **détail d'une écriture**, **profil personnel / MFA** | Ajoutés comme écrans complémentaires (§ 16) ou intégrés aux écrans existants : **aucun module n'est supprimé** |
| ⚠️ UX-05 | « **Approvisionnement** » se fait en deux temps (AJ-06) : confirmation par un approbateur, puis réception par le caissier | L'écran prévoit ces deux étapes de façon explicite |
| ⚠️ UX-06 | « **Paramètres** » ne doit contenir **aucun réglage** du solde négatif (D-11) | La règle est affichée comme **règle fixe, non modifiable** |
| ⚠️ UX-07 | Les questions **Q-42** (aucune écriture après la clôture du jour) et **Q-43** (annulation d'une restitution sur une avance régularisée) sont encore ouvertes | Les écrans appliquent les propositions par défaut ; ils changeront si les réponses diffèrent |
| ✅ UX-08 | **Nom du produit : CashFlow** (décision du client) ; logo non encore fourni | Sous-titre « Gestion de caisse interne » ; **symbole provisoire** (coffre + pièce, couleurs Bethel) marqué PROVISOIRE dans Figma, à remplacer par le logo définitif |
| ⚠️ UX-09 | **ADM** ne voit pas le détail des opérations (V-04-06) | Le menu de l'ADM ne contient que l'administration ; son tableau de bord est un tableau d'administration |

---

## 1. Principes UX directeurs

| # | Principe | Traduction dans les interfaces |
|---|---|---|
| P-01 | **L'argent réel est sacré** | Toute action qui crée une écriture (✚) est **rare, explicite et confirmée** : un seul bouton par écran, libellé avec le montant, récapitulatif avant validation, protection contre le double clic (B-02, B-03) |
| P-02 | **Le solde se lit, il ne se saisit pas** | Le solde est affiché partout où il compte, jamais modifiable ; l'effet d'une action est montré « avant / après » |
| P-03 | **Ce qui est validé est figé** | Les écrans d'un objet comptabilisé sont en **lecture seule** ; les seules actions sont : consulter, imprimer un duplicata, demander l'annulation |
| P-04 | **Montrer pourquoi c'est bloqué** | Un refus explique la règle, le chiffre en cause et la prochaine étape possible (ex. « Remise partielle possible jusqu'à 60 000 FCFA ») |
| P-05 | **Chaque profil voit son travail** | Menu, tableau de bord et actions dépendent du profil ; les files « à faire » sont au premier plan |
| P-06 | **Distinguer l'intention de l'effet** | Badge de statut (cycle de vie) toujours distinct de l'indicateur de mouvement (journal) |
| P-07 | **Traçabilité visible** | Chaque objet a sa « ligne de vie » consultable en un clic |
| P-08 | **Sobriété** | Peu de couleurs, chacune porteuse de sens ; aucune décoration |
| P-09 | **Densité maîtrisée** | Tableaux denses pour les professionnels, formulaires aérés pour limiter les erreurs |

---

## 2. Organisation générale de l'application

### 2.1 Gabarit principal

```
┌──────────────┬──────────────────────────────────────────────────────────────┐
│              │ EN-TÊTE (64 px) : caisse · solde · journée · recherche · 🔔 · │
│   MENU       │                    utilisateur / profil                      │
│   LATÉRAL    ├──────────────────────────────────────────────────────────────┤
│   (248 px,   │ BANDEAU SYSTÈME (si besoin) : intégrité, clôture en cours…   │
│   repliable  ├──────────────────────────────────────────────────────────────┤
│   à 72 px)   │ EN-TÊTE DE PAGE : fil d'Ariane · titre · n° · statut ·       │
│              │                   actions principales                        │
│              ├──────────────────────────────────────────────────────────────┤
│              │ CONTENU                                                      │
│              │  ├─ Zone principale (8 colonnes)                             │
│              │  └─ Panneau contextuel (4 colonnes) : solde, éligibilité,    │
│              │     circuit d'approbation, ligne de vie                      │
└──────────────┴──────────────────────────────────────────────────────────────┘
```

### 2.2 Types de pages

| Type | Usage | Structure |
|---|---|---|
| **Liste** | Opérations, avances, écarts, annulations, utilisateurs… | En-tête de page · onglets de statut · barre de filtres · tableau · pagination |
| **Détail** | Un objet (opération, avance, écart, clôture…) | En-tête de page (n°, statut, actions) · bloc montants · onglets (Informations, Pièces, Mouvements, Historique) · panneau contextuel |
| **Formulaire** | Création / modification d'un brouillon | Sections · panneau contextuel en temps réel · barre d'actions collante en bas |
| **Assistant** (étapes) | Clôture, passation, correction, reprise | Indicateur d'étapes · une étape par écran · navigation Précédent / Suivant |
| **Tableau de bord** | Accueil par profil | Grille de cartes indicateurs · files d'actions · alertes |
| **Visionneuse** | PDF, justificatifs | Document au centre · métadonnées et actions à droite |
| **Panneau latéral** (tiroir, 480 px) | Aperçu rapide depuis une liste, saisie courte (note, motif) | Superposé à droite ; la liste reste visible |

### 2.3 Plateformes et tailles

| Taille | Statut | Usage |
|---|---|---|
| Bureau 1440 × 900 | **Référence des maquettes** | Toutes les fonctions |
| Bureau 1280 × 800 | Largeur minimale garantie | Toutes les fonctions |
| Tablette 1024 | 🟡 Consultation, approbations, tableau de bord | Les actions de caisse (remise, clôture) restent possibles mais ne sont pas optimisées |
| Mobile | 🟡 Hors périmètre initial | Évolution : approbations et consultation |

---

## 3. Menu latéral et navigation

### 3.1 Structure du menu

| Section | Entrée | Icône (Lucide) | Écran | Profils 🔒 |
|---|---|---|---|---|
| — | Tableau de bord | `layout-dashboard` | SCR-02 | Tous sauf DEM |
| — | Mes demandes | `inbox` | Liste filtrée | DEM |
| **Caisse** | Situation de caisse | `wallet` | SCR-03 | CAI, N1ˢ, N2, N3, CTL |
| | Remises et réceptions | `hand-coins` | SCR-07 | CAI |
| | Journal de caisse | `book-open` | SCR-10 | CAI, N2, N3, CTL, CPT |
| **Opérations** | Approvisionnements | `arrow-down-to-line` | SCR-04 | CAI, N1, N2, N3, CTL, CPT |
| | Dépenses | `receipt` | SCR-05 | CAI, N1, N2, N3, CTL, CPT |
| | Autorisations de sortie | `file-signature` | SCR-06 | CAI, DEM, N1, N2, N3, CTL, CPT |
| | Restitutions et remboursements | `arrow-left-right` | SCR-09 | CAI, DEM, N1, N2, N3, CTL, CPT |
| **Avances** | Avances | `hourglass` | SCR-08 | CAI, DEM, N1, N2, N3, CTL, CPT |
| | Dérogations | `shield-alert` | SCR-C03 | CAI, N1, N2, N3, CTL |
| **Validation** | À approuver *(compteur)* | `check-check` | SCR-C01 | N1, N2, N3 |
| **Contrôle** | Clôtures | `lock` | SCR-12 | CAI, N2, N3, CTL, CPT |
| | Écarts | `scale` | SCR-13 | CAI, N2, N3, CTL |
| | Annulations et corrections | `rotate-ccw` | SCR-11 | CAI, N1, N2, N3, CTL, CPT |
| | Passation de caisse | `repeat` | SCR-C04 | CAI, N1, N2, N3 |
| **Analyse** | Rapports | `bar-chart-3` | SCR-14 | CAI, N1ˢ, N2, N3, CTL, CPT |
| | Historique et audit | `history` | SCR-14 (onglet) | N1ˢ, N2, N3, CTL |
| **Administration** | Utilisateurs | `users` | SCR-15 | ADM |
| | Paramètres | `settings` | SCR-16 | ADM (CPT : catégories) |
| | Tiers | `contact` | SCR-C05 | CAI, ADM |

ˢ limité au périmètre de service. Une section sans entrée accessible n'est pas affichée.

### 3.2 Comportement

| Élément | Règle |
|---|---|
| Entrée active | Fond `vert-marque/50`, barre verticale 3 px `vert-marque/600`, texte `vert-marque/700` en semi-gras |
| Compteurs | Pastille numérique à droite (ex. « À approuver 4 », « Écarts 1 ») ; rouge seulement pour un blocage (intégrité, écart en attente depuis plus que le délai paramétré) |
| Menu replié (72 px) | Icônes seules, info-bulle au survol ; état mémorisé par utilisateur |
| Pied du menu | Logo de l'entreprise, nom de la caisse, version du logiciel |
| Fil d'Ariane | Sur toutes les pages sauf le tableau de bord : `Opérations › Autorisations de sortie › AS-2026-000120` |
| Recherche globale | Champ dans l'en-tête ; recherche par **n° de pièce** (AS-…, DJ-…, EC-…), n° d'écriture, nom de tiers ; raccourci `/` |
| Actions « Nouveau » | Bouton principal en haut à droite des listes ; menu « + Nouveau » dans l'en-tête pour CAI (Dépense, Autorisation, Restitution, Remboursement, Approvisionnement) |
| Règle de visibilité 🔒 | Une action **jamais permise** au profil est **masquée** ; une action permise mais **bloquée par le contexte** (plafond, séparation des tâches, statut) est **désactivée**, avec une info-bulle qui en donne la raison |

---

## 4. En-tête et informations de session

### 4.1 Contenu (de gauche à droite)

| Zone | Contenu | Règle |
|---|---|---|
| Caisse | Libellé de la caisse | Fixe (une seule caisse, A-08) |
| **Solde courant** 🔒 | `Solde 415 000 FCFA` ; clic → SCR-03 | Visible pour CAI, N2, N3, CTL, CPT ; mis à jour après chaque écriture ; jamais modifiable |
| **État de la journée** | Pastille : `Journée ouverte` (vert) · `Clôture en cours — remises suspendues` (ambre) · `Journée close (provisoire)` (ambre) · `Journée close` (gris) · `Aucun mouvement aujourd'hui` (gris) | AJ-08, V-03-02, D-19 |
| Recherche globale | Champ 320 px | § 3.2 |
| « + Nouveau » 🔒 | Menu de création | CAI, DEM, N1+ |
| Notifications | Cloche + compteur non lus → panneau (SCR-C06) | § 9 |
| Utilisateur | Avatar à initiales, nom, **profil actif** (ex. « Responsable financier — N2 ») | Si l'utilisateur agit **par délégation** : pastille « Délégation de M. X jusqu'au 30/11 » |

### 4.2 Menu utilisateur

Mon profil (SCR-C07) · Sécurité et MFA · Mes délégations (N1+) · Aide · Déconnexion.

### 4.3 Session

| Élément | Règle 🟡 |
|---|---|
| Expiration | Après 15 min d'inactivité ; avertissement modal 60 s avant, avec « Rester connecté » |
| Expiration pendant une saisie | Le brouillon est enregistré automatiquement (si l'utilisateur est l'auteur) ; après reconnexion, retour sur la page |
| Expiration pendant une remise | La demande n'est **pas** envoyée ; après reconnexion, l'opération est rouverte avec la **même clé d'idempotence** (B-03) |
| Plusieurs onglets | Autorisés ; un changement d'état réalisé dans un autre onglet est détecté (conflit de version, § 6.6) |

### 4.4 Bandeaux système (sous l'en-tête, pleine largeur)

| Priorité | Bandeau | Couleur | Contenu | Action |
|:-:|---|---|---|---|
| 1 | **Intégrité suspendue** | Danger | « Les comptabilisations sont suspendues : une anomalie d'intégrité du journal a été détectée le … » | N3 : « Examiner » → RP-37 ; levée par décision N3 |
| 2 | **Clôture en cours** | Avertissement | « Clôture de la journée en cours par … depuis 17:42. Les remises et réceptions sont suspendues. » | CAI : « Reprendre la clôture » |
| 3 | **Journée close** | Information | « La journée du 28/11 est close. Les mouvements reprendront le 29/11. » (Q-42) | — |
| 4 | **Solde bas** | Avertissement | « Solde inférieur au seuil d'alerte (100 000 FCFA). Un approvisionnement est recommandé. » | CAI : « Nouvel approvisionnement » |
| 5 | **Clôture provisoire en attente** | Avertissement | « 2 journées en clôture provisoire depuis plus de 3 jours. » | N2 : « Voir les écarts » |

Au plus **deux** bandeaux affichés en même temps (les plus prioritaires) ; les autres restent accessibles dans le centre de notifications.

---

## 5. Tableau de bord — principes

Le tableau de bord est **propre à chaque profil** (P-05). Il contient uniquement des **lectures** et des **raccourcis** vers les files de travail ; aucune action financière directe.

| Bloc | CAI | N1 | N2 / N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| Carte « Solde de caisse » (théorique, dernier comptage) | ✔ | — | ✔ | ✔ | ✔ | — |
| Carte « Engagements » et « Solde disponible après engagements » | ✔ | ✔ | ✔ | ✔ | — | — |
| Entrées / sorties du jour et du mois | ✔ | — | ✔ | ✔ | ✔ | — |
| Remises à effectuer (opérations approuvées) | ✔ | — | — | — | — | — |
| À approuver (par type, avec montants) | — | ✔ | ✔ | — | — | — |
| Avances : en cours, échues, en litige (nombre et montant) | ✔ | ✔ˢ | ✔ | ✔ | ✔ | — |
| Écarts en cours et ancienneté | ✔ | — | ✔ | ✔ | — | — |
| Clôtures provisoires en attente | ✔ | — | ✔ | ✔ | — | — |
| Dérogations demandées | — | — | ✔ | ✔ | — | — |
| Annulations à valider | — | ✔ | ✔ | — | — | — |
| Graphique : flux de caisse sur 30 jours | — | — | ✔ | ✔ | ✔ | — |
| État du contrôle d'intégrité | — | — | N3 | ✔ | — | — |
| Utilisateurs, affectations à échéance, délégations actives | — | — | — | — | — | ✔ |

Spécification détaillée : SCR-02.

---

## 6. Formulaires de saisie

### 6.1 Disposition

| Règle | Détail |
|---|---|
| Grille | Zone de formulaire sur 8 colonnes, **2 champs par ligne** au maximum ; panneau contextuel à droite (4 colonnes, collant au défilement) |
| Sections | Titre de section H3 + description courte ; ordre : **Nature → Bénéficiaire → Montant → Justification → Pièces** |
| Libellés | Au-dessus du champ, jamais remplacés par le texte indicatif ; `*` pour un champ obligatoire et mention « * Champ obligatoire » en tête |
| Aide | Texte d'aide sous le champ (12 px, `neutral-500`) |
| Barre d'actions | Collante en bas, alignée à droite : **Soumettre** (principal) · Enregistrer le brouillon (secondaire) · Abandonner (tertiaire, à gauche, seulement pour un brouillon existant) |
| Brouillon | Enregistrement automatique toutes les 30 s et à la sortie du champ (🟡) ; indicateur « Brouillon enregistré à 10:42 » |

### 6.2 Champ « Montant » (composant `InputMontant`)

| Règle | Détail |
|---|---|
| Saisie | Chiffres uniquement ; séparateur de milliers inséré à la volée (espace fine insécable) ; **aucune décimale** (D-18) ; suffixe fixe « FCFA » |
| Alignement | À droite, chiffres tabulaires |
| Montant en lettres | Affiché sous le champ, en temps réel : « Quatre-vingt mille francs CFA » (DOC-03) |
| Contrôles | > 0 ; plafonds informatifs (« Au-delà de 50 000 FCFA, approbation N2 requise ») ; jamais de signe saisi (RG-07) |
| Lecture seule | Fond `neutral-50`, cadenas, info-bulle explicative (ex. « Montant égal au montant approuvé (A-06) ») |

### 6.3 Autres champs spécialisés

| Composant | Règle |
|---|---|
| `SelectTiers` | Liste déroulante avec recherche (nom, matricule, code) ; affiche le type et le service ; CAI peut « + Créer un tiers » dans un tiroir ; tiers inactifs non proposés (OP-06) |
| `SelectCategorie` | Liste hiérarchique, recherche ; compte comptable affiché en gris ; catégories réservées (perte, excédent de caisse) absentes |
| `DateEvenement` | Date du jour par défaut ; **dates futures interdites** ; dates antérieures à la dernière clôture interdites, avec info-bulle |
| `ZoneJustificatif` | Glisser-déposer ou parcourir ; PDF, JPEG, PNG ≤ 10 Mo (V-06-03) ; miniature, nom, taille ; **contrôle d'empreinte** à l'import : alerte « Ce document est déjà rattaché à DJ-2026-000298 » (INV-17) |
| `ChoixCarte` | Choix exclusif sous forme de cartes (ex. Sortie définitive / Avance à régulariser), avec titre, description et icône |
| `ZoneMotif` | Zone de texte avec compteur, minimum 10 caractères (🟡), obligatoire selon le contexte |

### 6.4 Validation

| Moment | Comportement |
|---|---|
| Sortie du champ | Erreur de format affichée sous le champ (texte `danger-700` + icône) |
| Soumission | Contrôle complet ; s'il y a des erreurs : résumé en haut du formulaire (liste de liens vers les champs), focus sur le premier champ en erreur |
| Contrôles serveur | Plafond, éligibilité, tiers actif, unicité des justificatifs : résultat affiché dans le panneau contextuel **avant** la soumission (vérification en temps réel, 🟡) |
| Soumission réussie | Toast de succès + redirection vers le **détail** de l'objet, qui affiche son numéro définitif |

### 6.5 Panneau contextuel (à droite)

Selon le formulaire : solde courant et solde disponible · niveau d'approbation requis (« Sera approuvé par : Responsable financier — N2 ») · éligibilité du bénéficiaire (avance) · encours / plafond · avertissements (solde insuffisant au moment de la saisie, RG-09).

### 6.6 Conflit de version

Si l'objet a changé entre l'ouverture et l'enregistrement (G-VER) : modale « Cette opération a été modifiée par … à 10:41. » avec « Recharger » (les saisies locales sont affichées pour être recopiées). Jamais d'écrasement silencieux.

---

## 7. Tableaux de données

### 7.1 Anatomie

```
[Onglets de statut : Tous 128 · Brouillons 3 · Soumises 5 · Approuvées 2 · Comptabilisées 110 · …]
[Barre de filtres : Recherche · Période · Tiers · Catégorie · Montant min–max · + Filtre · Vues enregistrées ▾ · Exporter ▾]
┌──────────────┬────────────┬──────────────────┬─────────────┬──────────────┬──────────────┬────┐
│ N° pièce     │ Date       │ Bénéficiaire     │ Catégorie   │      Montant │ Statut       │  ⋯ │
├──────────────┼────────────┼──────────────────┼─────────────┼──────────────┼──────────────┼────┤
│ AS-2026-0120 │ 28/11/2026 │ K. Traoré        │ Missions    │    80 000    │ ● Comptab.   │  ⋯ │
└──────────────┴────────────┴──────────────────┴─────────────┴──────────────┴──────────────┴────┘
[Ligne de totaux (si pertinent)]                         [1–25 sur 128 · 25 ▾ · ‹ 1 2 3 … ›]
```

### 7.2 Règles

| Règle | Détail |
|---|---|
| Densité | « Confortable » (ligne 48 px) par défaut ; « Compacte » (36 px) au choix, mémorisée |
| En-tête | Collant ; tri par clic sur la colonne (icône) ; colonnes redimensionnables ; choix des colonnes |
| Montants | Alignés à droite, chiffres tabulaires, sans « FCFA » dans les cellules (indiqué dans l'en-tête : « Montant (FCFA) ») |
| Journal | **Deux colonnes** « Entrée » et « Sortie » + « Solde » plutôt qu'un signe ; entrées en `success-700`, sorties en `neutral-900` (une sortie n'est pas une anomalie, donc pas de rouge) |
| Statut | Colonne avec badge (§ 10) |
| Clic sur une ligne | Ouvre le détail (page) ; `⋯` en fin de ligne : actions rapides autorisées (Voir, Imprimer un duplicata, Demander l'annulation…) |
| Aperçu | Survol du n° → info-bulle : montant, statut, bénéficiaire |
| Sélection multiple | Uniquement pour l'**export** ; ✅ **aucune action financière groupée** (pas d'approbation, de remise ni d'annulation en masse) (P-01) |
| Pagination | 25 / 50 / 100 lignes ; total affiché |
| Totaux | Ligne de totaux en pied de tableau pour les listes de mouvements et les rapports, calculés **sur l'ensemble filtré**, pas seulement sur la page |
| Vues enregistrées | Filtres sauvegardés par utilisateur (ex. « Mes avances échues ») 🟡 |
| États | Chargement : squelette de 8 lignes · Vide : illustration sobre + texte + action (« Aucune dépense ce mois-ci. + Nouvelle dépense ») · Vide après filtre : « Aucun résultat pour ces filtres. Réinitialiser » · Erreur : alerte avec « Réessayer » |
| Export | Menu « Exporter » : PDF, Excel ; l'export respecte les filtres ; il est tracé (`evenement_historique`) |

---

## 8. Fenêtres de confirmation

### 8.1 Typologie

| Type | Usage | Structure |
|---|---|---|
| **M1 — Confirmation simple** | Abandonner un brouillon, retirer un dépôt | Titre-question, texte d'une ligne, boutons « Annuler » / verbe d'action |
| **M2 — Décision avec motif** | Rejeter, renvoyer, retirer une approbation, refuser, mettre en litige, demander une annulation, révoquer | Titre, rappel de l'objet (n°, montant, tiers), `ZoneMotif` obligatoire, bouton désactivé tant que le motif est vide |
| **M3 — Confirmation financière ✚** | Exécuter une remise ou une réception, valider une annulation, exécuter une régularisation d'écart | Voir § 8.2 |
| **M4 — Blocage** | Refus de M08 ou d'une règle métier | Icône, titre, explication de la règle, chiffres en cause, **prochaine étape** proposée ; un seul bouton « Compris » + action alternative éventuelle |
| **M5 — Approbation** | Approuver, confirmer, accorder | Récapitulatif, champ « Montant approuvé » (≤ demandé), commentaire facultatif, mention du plafond du décideur |

### 8.2 Confirmation financière (M3) — composant `ModaleConfirmationFinanciere`

```
┌──────────────────────────────────────────────────────────┐
│  Confirmer la remise des fonds                        ✕  │
│  AS-2026-000120 · Avance à régulariser · K. Traoré       │
├──────────────────────────────────────────────────────────┤
│  Montant approuvé                         100 000 FCFA   │
│  Montant remis                             80 000 FCFA   │
│  Quatre-vingt mille francs CFA                           │
│  Non remis (libéré définitivement)         20 000 FCFA   │
│  ───────────────────────────────────────────────────     │
│  Solde avant                              500 000 FCFA   │
│  Solde après                              420 000 FCFA   │
├──────────────────────────────────────────────────────────┤
│  ☐ Je confirme avoir remis 80 000 FCFA à K. Traoré,      │
│    qui a signé l'autorisation.                           │
├──────────────────────────────────────────────────────────┤
│  Cette action crée une écriture définitive au journal.   │
│  Elle ne pourra être corrigée que par une annulation.    │
│                         [ Retour ]  [ Confirmer la remise de 80 000 FCFA ] │
└──────────────────────────────────────────────────────────┘
```

| Règle | Détail |
|---|---|
| Bouton principal | Libellé **avec le montant** ; désactivé tant que la case n'est pas cochée ; **après le clic : désactivé, indicateur de chargement**, aucune seconde soumission possible (B-02) |
| Clé d'idempotence | Générée à l'ouverture de la modale, réutilisée en cas de nouvelle tentative (B-03) |
| Touche Entrée | **Ne valide pas** cette modale (évite les validations accidentelles) ; Échap ferme si aucune requête n'est en cours |
| Réseau lent | Après 10 s : « La demande est en cours de traitement. Ne fermez pas cette fenêtre. » ; en cas de coupure : « Résultat incertain : vérifier » → nouvelle requête avec la même clé, qui renvoie le résultat réel |
| Succès | Modale fermée → toast « Écriture n° 41 enregistrée — solde : 420 000 FCFA » + actions (« Imprimer le reçu », « Voir l'écriture ») ; la page de l'objet passe en lecture seule |
| Refus | Bascule en M4 (§ 8.3) sans fermer le contexte |

### 8.3 Messages de blocage (codes de refus de M08)

| Code | Titre | Texte | Prochaine étape |
|---|---|---|---|
| SOLDE_INSUFFISANT | Solde insuffisant | « Le solde de la caisse (60 000 FCFA) ne permet pas de remettre 100 000 FCFA. Le solde ne peut jamais devenir négatif. » | AUT/RBF : « Remettre partiellement (au plus 60 000 FCFA) » ; sinon : « Demander un approvisionnement » |
| JOURNEE_CLOSE | Journée close | « La journée du 28/11 est close. Aucun mouvement ne peut plus y être enregistré. » | « Les mouvements reprendront demain » (Q-42) |
| (clôture en cours) | Clôture en cours | « Une clôture est en cours : les remises sont suspendues. » | « Revenir plus tard » / CAI : « Reprendre la clôture » |
| ETAT_INVALIDE / DEJA_COMPTABILISEE | Opération déjà traitée | « Cette opération a déjà été comptabilisée (écriture n° 41 à 10:42 par A. Koné). » | « Voir l'écriture » |
| MONTANT_INVALIDE | Montant non autorisé | « Le montant remis ne peut pas dépasser le montant approuvé (100 000 FCFA). » | Corriger |
| INELIGIBLE | Bénéficiaire inéligible | « K. Traoré a une avance échue non régularisée (AS-2026-000098, solde 30 000 FCFA). » | « Demander une dérogation » / « Voir l'avance » |
| CAISSE_INACTIVE | Caisse suspendue | « La caisse est suspendue. » | Contacter l'administrateur |
| INTEGRITE_SUSPENDUE | Comptabilisations suspendues | « Une anomalie d'intégrité a été détectée. Les mouvements sont suspendus jusqu'à décision de la Direction. » | — |

---

## 9. Notifications et alertes

### 9.1 Canaux

| Canal | Usage | Comportement |
|---|---|---|
| **Toast** | Retour immédiat d'une action | En bas à droite ; succès et information : disparaît après 5 s ; **erreur : reste affiché** jusqu'à fermeture ; au plus 3 empilés |
| **Alerte en ligne** | Information liée à un bloc (formulaire, panneau) | Encadré coloré avec icône, dans le flux de la page |
| **Bandeau système** | État global de la caisse | § 4.4 |
| **Centre de notifications** | Travail à faire et événements | Panneau depuis la cloche ; SCR-C06 |
| **Courriel** | Approbations en attente, relances d'avances, escalades, écarts | M15 ; contient un lien, jamais de montant détaillé ni de pièce jointe (🟡) |

### 9.2 Événements notifiés

| Événement | Destinataires | Canal |
|---|---|---|
| Opération soumise dans mon plafond | N1/N2/N3 concernés | Centre + courriel (regroupé 🟡) |
| Opération approuvée / rejetée / renvoyée | Auteur ; CAI (si approuvée : à remettre) | Centre |
| Approbation qui expire dans 24 h | CAI, approbateur | Centre |
| Avance : échéance dans N jours / échue / relance / escalade | Bénéficiaire (courriel si compte), CAI, N1, N2 (escalade) | Centre + courriel |
| Dérogation demandée / accordée / refusée | N2/N3 ; demandeur | Centre |
| Écart constaté | N2, N3 | Centre + courriel |
| Investigation ordonnée | Investigateur | Centre + courriel |
| Annulation demandée / validée / refusée | Valideurs ; demandeur | Centre |
| Clôture provisoire en attente au-delà du délai | N2, CAI | Centre |
| Solde sous le seuil d'alerte | CAI, N2 | Centre + bandeau |
| Anomalie d'intégrité | N3, CTL | Centre + courriel + bandeau |
| Modification d'un plafond ou d'un paramètre | N3 | Centre + courriel |

---

## 10. États des opérations

### 10.1 Composant `BadgeStatut`

Pastille arrondie (hauteur 22 px) : **icône + libellé**, jamais la couleur seule. Fond clair et texte foncé de la même famille.

| Famille | Fond / texte | Sens |
|---|---|---|
| Neutre | `neutral-100` / `neutral-700` | En préparation, terminé sans effet |
| Information | `info-50` / `info-700` | En attente d'une action |
| Engagement | `engage-50` / `engage-700` | Décidé, pas encore exécuté |
| Succès | `success-50` / `success-700` | Exécuté, régularisé, définitif |
| Avertissement | `warning-50` / `warning-800` | Requiert une attention (échue, provisoire, écart) |
| Danger | `danger-50` / `danger-700` | Refusé, litige, blocage |
| Annulé | `neutral-100` / `neutral-500`, libellé barré | Contre-passé |

### 10.2 Opérations (APP, DEP, AUT, RES, RBF)

| Statut | Libellé affiché | Famille | Icône | Remarque |
|---|---|---|---|---|
| BROUILLON | Brouillon | Neutre | `pencil` | |
| SOUMISE | En attente d'approbation | Information | `clock` | Sous-libellé : « Niveau N2 » |
| APPROUVEE | Approuvée — à remettre | Engagement | `check` | APP : « Confirmée — à recevoir » |
| COMPTABILISEE | Comptabilisée | Succès | `circle-check` | Sous-libellé : « Écriture n° 41 » ; remise partielle : « Remise partielle » |
| REJETEE | Rejetée | Danger | `x-circle` | |
| ABANDONNEE | Abandonnée | Neutre | `archive` | |
| EXPIREE | Expirée | Neutre | `timer-off` | |
| ANNULEE | Annulée | Annulé | `rotate-ccw` | Lien vers l'écriture d'annulation |

### 10.3 Avances (AJ-01 : statut stocké + états dérivés)

Le badge principal reflète le statut stocké ; un **badge secondaire** indique l'état dérivé.

| Statut / dérivé | Libellé | Famille | Icône |
|---|---|---|---|
| OUVERTE | En cours | Information | `hourglass` |
| + en régularisation | Régularisation en cours | (secondaire) Information | `file-plus` |
| + échue | Échue depuis 5 j | (secondaire) Avertissement | `alert-triangle` |
| A_VALIDER | Régularisation à valider | Engagement | `clipboard-check` |
| REGULARISEE | Régularisée | Succès | `circle-check` |
| EN_LITIGE | En litige | Danger | `gavel` |
| ANNULEE | Annulée | Annulé | `rotate-ccw` |

### 10.4 Écarts

| Statut | Libellé | Famille |
|---|---|---|
| CONSTATE | Constaté | Avertissement |
| EXPLIQUE | Expliqué | Avertissement |
| EN_INVESTIGATION | En investigation | Information |
| DECISION_PROPOSEE | Décision proposée | Engagement |
| DECIDE | Décidé — à régulariser | Engagement |
| REGULARISE | Régularisé | Succès |
| RESOLU_SANS_ECRITURE | Résolu sans écriture | Succès |

Indicateur de sens à côté : `Manquant` (icône `trending-down`) / `Excédent` (`trending-up`), en neutre (ni rouge ni vert : un écart n'est pas une faute, D-15).

### 10.5 Clôtures, journées, dérogations, annulations

| Objet | Statut → libellé (famille) |
|---|---|
| Clôture | EN_COURS → En cours (Information) · PROVISOIRE → Provisoire — avec réserve (Avertissement) · DEFINITIVE → Définitive (Succès) · ABANDONNEE → Abandonnée (Neutre) |
| Journée | OUVERTE → Ouverte (Succès) · CLOSE_PROVISOIRE → Close provisoirement (Avertissement) · CLOSE_DEFINITIVE → Close (Neutre) |
| Dérogation | DEMANDEE → Demandée (Information) · ACCORDEE → Accordée (Engagement) · REFUSEE → Refusée (Danger) · CONSOMMEE → Utilisée (Succès) · EXPIREE → Expirée (Neutre) · REVOQUEE → Révoquée (Neutre) |
| Demande d'annulation | DEMANDEE → À valider (Information) · VALIDEE → Validée (Succès) · REFUSEE → Refusée (Danger) · RETIREE → Retirée (Neutre) |
| Dépôt | DEPOSE → Déposé · ACCEPTE → Accepté · PARTIELLEMENT_ACCEPTE → Partiellement accepté · REFUSE → Refusé · RETIRE → Retiré |
| Ligne de justificatif | PROPOSEE → Proposé · ACCEPTEE → Accepté · REFUSEE → Refusé · DETACHEE → Détaché |

### 10.6 Indicateur de mouvement (`TagSens`)

Distinct du statut (P-06) : `↓ Entrée` (`success-700`) · `↑ Sortie` (`neutral-700`). Utilisé dans le journal, les détails d'écriture et les listes mixtes.

### 10.7 Composant `CircuitApprobation`

Petite frise horizontale sur le détail d'une opération : `Créée (A. Koné, 10:02) → Soumise (10:05) → Approuvée N2 (M. Diallo, 11:20) → Remise (A. Koné, 14:03, écriture n° 41)`. Étape courante en surbrillance ; étape future en pointillés.

### 10.8 Composant `LigneDeVie`

Chronologie verticale de tous les `evenement_historique` de l'objet : date et heure, utilisateur et profil, événement, commentaire ou motif, valeurs avant/après dépliables. Filtres : décisions, mouvements, impressions, modifications.

---

## 11. Impression et consultation des documents

### 11.1 Visionneuse (`VisionneuseDocument`)

```
┌──────────────────────────────────────────┬────────────────────────┐
│ [‹ Retour]  AS-2026-000120 — Autorisation │  Informations          │
├──────────────────────────────────────────┤  Type, n°, statut      │
│                                          │  Généré le / par       │
│          Aperçu PDF / image              │  Empreinte (copiable)  │
│   (zoom, rotation, page x/y, plein écran)│  ───────────────────   │
│                                          │  Actions 🔒             │
│                                          │  [Imprimer l'original] │
│                                          │  [Imprimer un duplicata]│
│                                          │  [Télécharger]         │
│                                          │  ───────────────────   │
│                                          │  Impressions (liste)   │
│                                          │  Rattachements         │
└──────────────────────────────────────────┴────────────────────────┘
```

### 11.2 Règles d'impression

| Règle | Détail |
|---|---|
| Original | Bouton « Imprimer l'original » visible **une seule fois** (DOC-05) ; pour une autorisation, seulement en statut APPROUVEE (DOC-A) ; après impression, il est remplacé par « Imprimer un duplicata » |
| Duplicata | Modale M1 : « Le document portera la mention DUPLICATA n° 2. » ; chaque impression est tracée |
| Pièce annulée | Aperçu avec filigrane **ANNULÉ** et référence de l'écriture d'annulation (DOC-07) |
| Aperçu avant impression | Toujours affiché ; format A4 portrait (A5 pour le reçu de restitution 🟡) |
| Mise en page des pièces | Gabarit commun : en-tête de l'entreprise · titre et n° · bandeau de catégorie (SORTIE DÉFINITIVE / AVANCE À RÉGULARISER) · tableau des montants en chiffres et en lettres · zones de signature · QR code en bas à droite · pied de page (DOC-01 à DOC-06) |

### 11.3 Justificatifs

Miniatures dans l'onglet « Pièces » de chaque objet ; clic → visionneuse ; badge « Détaché » sur un justificatif détaché (avec motif) ; alerte « Document déjà utilisé » si l'empreinte est connue ; aucun bouton « Supprimer » (RG-58).

### 11.4 Vérification d'une pièce (QR code)

Le QR code ouvre l'écran SCR-C08 (utilisateur connecté) : n°, type, statut **actuel**, montant, date ; résultat clair : « Pièce authentique — Comptabilisée » / « Pièce annulée le … » / « Pièce inconnue ».

---

## 12. Identité visuelle

### 12.1 Positionnement

« **Rigueur sereine** » aux couleurs de **Bethel Performances** (décision du client, v0.2) : fond clair, beaucoup de blanc, le **vert Bethel** comme couleur principale, l'**orange Bethel** comme accent, des couleurs fonctionnelles réservées au sens, des chiffres très lisibles.

### 12.2 Couleurs

Source : logo officiel `bethel-powerbi-pub/public/logo-bethel-performances-recadre.png` (vert de la flèche #2A7B22, orange des barres #CC6600 ; mêmes valeurs que `bethel-powerbi-pub/src/theme.ts`).

| Rôle | Choix | Contraste / usage |
|---|---|---|
| **Principale** | **Vert Bethel** #2A7B22 (`vert-marque/600`) | Boutons principaux, navigation active ; texte blanc sur vert = 5,3:1 ✔ |
| Principale foncée | #22661C (`vert-marque/700`) | Survol, texte de marque, liens (7,0:1 sur blanc) |
| **Accent** | **Orange Bethel** #CC6600 (`orange-marque/600`) | Logo, éléments graphiques, mises en avant ponctuelles — **jamais pour du texte courant** (3,8:1) |
| Accent texte | #A85400 (`orange-marque/700`) | Texte d'accent (5,3:1) |
| **Neutres** | Gris légèrement chauds (#1E1A22 → #F7F6F8) | Textes, bordures, fonds |
| Fond de page | #F7F6F8 | Distingue les cartes blanches |
| Succès / entrées | Vert bleuté #1A7347 (distinct du vert de marque) | Toujours icône + libellé |
| Avertissement | Ambre #8A5700 sur #FFF6E0 (distinct de l'orange de marque) | Échéances, provisoire, écarts |
| Danger | Rouge #B42318 | Refus, blocages, litiges — jamais pour une simple sortie |
| Information | Bleu #1D5FA8 | En attente |
| Engagement | Indigo #4F46B5 | Approuvé non exécuté |

> ⚠️ **Arbitrage UX-10** : le vert et l'orange de la marque sont proches des couleurs fonctionnelles « succès » et « avertissement ». Mesures prises : teintes fonctionnelles distinctes (vert bleuté, ambre), **icône + libellé** obligatoires sur tous les statuts, orange réservé à l'accent graphique.

Pas de dégradés, pas d'ombres marquées, pas d'illustrations décoratives.

### 12.3 Typographie

| Usage | Police | Raison |
|---|---|---|
| Interface et chiffres | **Inter** (Google Fonts, libre) avec **chiffres tabulaires** (`tnum`) activés pour tous les montants et numéros | Lisibilité écran, alignement parfait des colonnes de chiffres |
| Empreintes, clés techniques | **JetBrains Mono** | Lecture caractère par caractère |
| Documents imprimés (PDF) | Inter | Cohérence |

### 12.4 Iconographie

- Bibliothèque **Lucide** (libre, disponible en plugin Figma), trait 1,75 px, tailles 16 px (dans le texte, les tableaux) et 20 px (menu, boutons).
- Une icône = un concept, de façon constante (tableau § 3.1 et § 10).
- Icônes toujours accompagnées d'un libellé, sauf dans le menu replié (avec info-bulle) et les boutons d'outils universels (fermer, rechercher).

### 12.5 Ton visuel des chiffres

- Montant principal d'un écran : 28 px semi-gras, tabulaire.
- Indicateurs (KPI) : 32 px semi-gras ; libellé au-dessus en 13 px `neutral-500` ; variation ou contexte en dessous.
- Le symbole « FCFA » est plus petit (60 % de la taille du chiffre) et en `neutral-500`.

---

## 13. Design system — fondations (tokens)

À créer comme **variables Figma** (collections : Couleurs primitives, Couleurs sémantiques, Espacements, Rayons, Typographie).

### 13.1 Couleurs primitives

Créées dans Figma (collection **Primitives**, masquées des sélecteurs).

| Famille | Valeurs |
|---|---|
| `vert-marque` | 50 #EEF6EC · 100 #D5EAD1 · 200 #A9D3A2 · 300 #74B66A · 500 #3A9A30 · **600 #2A7B22** · 700 #22661C · 800 #1B5216 · 900 #123A0F |
| `orange-marque` | 50 #FFF3E8 · 100 #FDDFC2 · 300 #F2A65E · 500 #E8862A · **600 #CC6600** · 700 #A85400 |
| `neutre` | 0 #FFFFFF · 25 #F7F6F8 · 50 #F1EFF2 · 100 #E6E3E8 · 200 #D2CED6 · 300 #B6B0BC · 500 #6B6472 · 700 #433D49 · 900 #1E1A22 |
| `succes` | 50 #E7F5EE · 700 #1A7347 |
| `ambre` | 50 #FFF6E0 · 300 #F2C063 · 800 #8A5700 |
| `rouge` | 50 #FDECEA · 700 #B42318 |
| `bleu` | 50 #E8F1FB · 700 #1D5FA8 |
| `indigo` | 50 #EEEDFB · 700 #4F46B5 |

> Contrastes vérifiés (WCAG AA) : tous les couples texte/fond des badges ≥ 4,5:1.

### 13.2 Couleurs sémantiques

| Token | Primitive | Usage |
|---|---|---|
| `bg-page` | neutral-25 | Fond général |
| `bg-surface` | neutral-0 | Cartes, tableaux, modales |
| `bg-subtle` | neutral-50 | En-têtes de tableau, champs en lecture seule |
| `border-default` | neutral-100 | Bordures de cartes et de tableaux |
| `border-strong` | neutral-200 | Bordures de champs |
| `text-primary` | neutral-900 | Texte courant |
| `text-secondary` | neutral-500 | Libellés, aides |
| `text-disabled` | neutral-300 | |
| `action/principale` / `-survol` / `-presse` | vert-marque 600 / 700 / 800 | Bouton principal |
| `bordure/focus` | vert-marque 500, 2 px + 2 px de décalage | Focus clavier |
| `montant/entree` | succes 700 | Entrées |
| `amount-out` | neutral-900 | Sorties |
| `status-*` | familles du § 10.1 | Badges |

### 13.3 Typographie (Inter)

| Style | Taille / interligne | Graisse | Usage |
|---|---|---|---|
| `display` | 32 / 40 | 600 | KPI |
| `amount-lg` | 28 / 36 | 600, tnum | Montant principal |
| `h1` | 24 / 32 | 600 | Titre de page |
| `h2` | 20 / 28 | 600 | Titre de carte |
| `h3` | 16 / 24 | 600 | Titre de section |
| `body` | 14 / 20 | 400 | Texte courant, cellules |
| `body-strong` | 14 / 20 | 600 | |
| `small` | 13 / 18 | 400 | Libellés de KPI, métadonnées |
| `caption` | 12 / 16 | 400 | Aide, horodatages |
| `overline` | 11 / 16 | 600, majuscules, interlettrage +4 % | Titres de section du menu |
| `mono` | 13 / 18 | JetBrains Mono 400 | Empreintes |

### 13.4 Espacements, grille, rayons, élévation

| Fondation | Valeurs |
|---|---|
| Espacements (base 4) | 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 |
| Grille 1440 | 12 colonnes, gouttière 24, marges 32 (zone de contenu, hors menu) |
| Rayons | 4 (badges, puces) · 6 (champs, boutons) · 8 (cartes, modales) · 999 (pastilles) |
| Élévation | `e0` aucune (cartes : bordure seule) · `e1` 0 1 2 rgba(23,32,42,.06) (menus déroulants) · `e2` 0 8 24 rgba(23,32,42,.12) (modales, tiroirs) |
| Tailles de contrôle | Petit 32 px · Moyen 40 px (défaut) · Grand 48 px (bouton de confirmation financière) |
| Animation | 150 ms (survol, focus) · 200 ms (tiroir, modale) · aucune animation décorative ; respect de « réduire les animations » |
| Couches (z-index) | contenu 0 · en-tête 100 · tiroir 200 · modale 300 · toast 400 |

---

## 14. Design system — composants réutilisables

Chaque composant est créé dans Figma avec **variantes et propriétés** (taille, état, icône, etc.) et **auto-layout**.

### 14.1 Fondamentaux

| Composant | Variantes / propriétés | États |
|---|---|---|
| `Bouton` | Principal, Secondaire, Tertiaire (texte), Danger, Fantôme · Petit / Moyen / Grand · icône avant / après / seule | Repos, survol, pressé, focus, désactivé, **chargement** |
| `BoutonFinancier` | Grand, principal, libellé avec montant | Repos, désactivé (case non cochée), chargement — ne revient jamais à « repos » après un succès |
| `Lien` | Interne, externe | |
| `Champ` (texte) | Avec / sans icône, suffixe, compteur | Repos, focus, rempli, erreur, désactivé, lecture seule |
| `InputMontant` | Éditable, verrouillé · avec montant en lettres | idem + « au-delà du plafond » (info) |
| `SelectTiers`, `SelectCategorie`, `Select`, `Combobox` | Simple, recherche, création intégrée | Ouvert, vide, chargement |
| `ChampDate`, `PlagesDates` | | Dates interdites grisées |
| `ZoneMotif` | Obligatoire / facultatif | Avec compteur |
| `ZoneJustificatif` | Vide, glisser-survol, en cours d'import, importé, erreur, doublon détecté | |
| `CaseACocher`, `Radio`, `Interrupteur` | | |
| `ChoixCarte` | 2 à 4 cartes, avec icône et description | Sélectionnée, désactivée |
| `BadgeStatut` | Toutes les familles (§ 10.1) | |
| `TagSens` | Entrée / Sortie | |
| `Pastille` (compteur) | Neutre / Danger | |
| `Puce` (filtre) | Supprimable | |
| `Avatar` | Initiales, taille 24 / 32 | |
| `InfoBulle` | Haut / bas / gauche / droite | |

### 14.2 Affichage des données

| Composant | Description |
|---|---|
| `Montant` | Formatage FCFA, tailles (cellule, corps, lg, display), sens (neutre, entrée, sortie), montant en lettres facultatif |
| `CarteKPI` | Libellé, valeur, contexte (ex. « au 28/11 à 17:00 »), lien « Voir » ; variante avec alerte |
| `ListeCleValeur` | Paires libellé / valeur, 1 ou 2 colonnes |
| `Tableau` | § 7 ; sous-composants : en-tête, ligne, cellule (texte, montant, badge, actions), ligne de totaux, état vide, squelette |
| `Pagination` | |
| `BarreFiltres` | Recherche, filtres en puces, vues enregistrées, export |
| `Onglets` | Avec compteurs |
| `JaugeEncours` | Barre : encours / plafond ; avertissement au-delà de 80 % (🟡), danger au-delà de 100 % |
| `BarreSoldeAvance` | Barre segmentée : justifié (J) · restitué (R) · reste à justifier · complément (C) |
| `ApercuSolde` | « Solde avant → Solde après », avec la variation |
| `CircuitApprobation` | § 10.7 |
| `LigneDeVie` | § 10.8 |
| `GrilleBilletage` | Lignes par valeur faciale : valeur · quantité (saisie) · sous-total ; total en pied ; billets puis pièces |
| `PanneauEligibilite` | Résultats des contrôles d'avance : ✓ / ✗ avec détail et action (« Demander une dérogation ») |
| `Etapes` (stepper) | Horizontal, 3 à 6 étapes ; état : à venir, en cours, terminée, en erreur |
| `Graphique` | Barres (flux), courbe (solde) ; couleurs principale et neutres |

### 14.3 Retours et superpositions

| Composant | Description |
|---|---|
| `Toast` | Succès, information, avertissement, erreur ; avec action facultative |
| `AlerteEnLigne` | 4 familles ; titre, texte, action |
| `Bandeau` | § 4.4 |
| `Modale` | M1 à M5 (§ 8) ; largeur 480 / 640 |
| `Tiroir` | 480 px, droite ; en-tête, contenu défilant, pied d'actions |
| `EtatVide` | Icône sobre, titre, texte, action |
| `Squelette` | Ligne, carte, tableau |
| `MenuActions` (`⋯`) | Liste d'actions, avec séparateur avant les actions sensibles |

### 14.4 Gabarits

| Gabarit | Contenu |
|---|---|
| `Coquille` | Menu + en-tête + zone de bandeaux + contenu |
| `EnTetePage` | Fil d'Ariane, titre, n°, badges, actions principales et secondaires |
| `PageListe` | En-tête + onglets + filtres + tableau |
| `PageDetail` | En-tête + bloc montants + onglets + panneau contextuel |
| `PageFormulaire` | En-tête + sections + panneau contextuel + barre d'actions collante |
| `PageAssistant` | En-tête + étapes + contenu + navigation |
| `PageVisionneuse` | § 11.1 |

---

## 15. Spécifications des écrans

Format : **Finalité** · **Profils** · **Structure** · **Composants** · **Informations affichées** · **Actions** · **Validations** · **États (erreur / succès / vide)** · **Interactions**.

---

### SCR-01 — Connexion

| Rubrique | Spécification |
|---|---|
| Finalité | Authentifier l'utilisateur de façon forte (MFA) |
| Profils | Tous |
| Structure | Page centrée sur fond `bg-page` : carte de 400 px avec logo de l'entreprise, titre « CashFlow » et sous-titre « Gestion de caisse interne », formulaire ; pied : version, mention de confidentialité. **Étape 2** : code MFA |
| Composants | `Champ` (identifiant), `Champ` mot de passe (afficher / masquer), `Bouton` principal, `Bouton` secondaire « Se connecter avec le compte de l'entreprise » (SSO, si configuré), `AlerteEnLigne`, champ code à 6 chiffres |
| Informations | Aucune donnée de l'entreprise avant l'authentification, hormis le logo et le nom |
| Actions | Se connecter · SSO · « Mot de passe oublié ? » → texte : « Contactez votre administrateur » (🟡 pas de réinitialisation automatique au départ) |
| Validations | Champs obligatoires ; code MFA : 6 chiffres |
| Erreurs | Message **générique** « Identifiant ou mot de passe incorrect » (ne révèle pas si le compte existe) · « Compte verrouillé jusqu'à 10:45 après 5 tentatives » · « Compte désactivé » · « Code incorrect » · « Session expirée, veuillez vous reconnecter » (après expiration) |
| Succès | Redirection vers la page demandée initialement ou le tableau de bord ; si plusieurs profils : profil principal (🟡 choix du profil actif dans le menu utilisateur) |
| Interactions | Entrée valide le formulaire ; focus initial sur l'identifiant ; verrouillage majuscules signalé |

---

### SCR-02 — Tableau de bord

| Rubrique | Spécification |
|---|---|
| Finalité | Donner à chaque profil sa situation et son travail du jour |
| Profils | Tous (contenu propre au profil, § 5) |
| Structure | **Ligne 1** : 4 `CarteKPI` · **Ligne 2** : « À faire » (8 col.) + « Alertes » (4 col.) · **Ligne 3** : graphique ou listes récentes (selon le profil) |
| Composants | `CarteKPI`, `Tableau` compact (5 lignes + « Voir tout »), `AlerteEnLigne`, `Graphique`, `BadgeStatut` |
| **Variante CAI** | KPI : Solde théorique · Engagements · Solde disponible · Entrées / sorties du jour. À faire : **Remises à effectuer** (n°, bénéficiaire, montant approuvé, approuvé le, expire le) · Dépôts à saisir · Journée à clôturer. Alertes : avances échues, solde bas, écarts en cours, clôtures provisoires |
| **Variante N1** | KPI : À approuver (nombre, montant) · Avances en cours de mon service · Échues · Annulations à valider. À faire : file d'approbation (5 plus anciennes) |
| **Variante N2 / N3** | KPI : Solde · Disponible après engagements · Avances échues / en litige · Écarts en cours. À faire : approbations, dérogations, décisions d'écart, clôtures provisoires. Graphique : flux de caisse 30 jours (barres entrées / sorties, courbe du solde). N3 : état d'intégrité |
| **Variante CTL** | KPI : Écarts, annulations du mois, dérogations du mois, état d'intégrité. Listes : dernières annulations, dérogations, écarts |
| **Variante CPT** | KPI : Dépenses du mois par nature (5 premières catégories), avances en cours. Raccourci : export comptable |
| **Variante ADM** | Utilisateurs actifs, affectations arrivant à échéance, délégations actives, dernières modifications de paramètres |
| Actions | Uniquement de la navigation (« Voir », « Ouvrir ») ; aucune action financière directe |
| États | Chargement : squelettes · Vide : « Rien à traiter pour le moment » · Erreur d'un bloc : message limité au bloc, avec « Réessayer » |
| Interactions | Clic sur une carte KPI → liste filtrée ; actualisation à l'arrivée sur la page et toutes les 60 s (🟡) ; date et heure de mise à jour affichées |

---

### SCR-03 — Situation de caisse

| Rubrique | Spécification |
|---|---|
| Finalité | Présenter en un écran l'état complet et exact de la caisse (RP-04) |
| Profils | CAI, N1ˢ (sans solde détaillé 🟡), N2, N3, CTL |
| Structure | **Bandeau principal** : Solde théorique (`display`), état de la journée, dernière écriture (n°, heure) · **4 cartes** : Engagements · Solde disponible après engagements · Avances en cours (montant, dont échues / en litige) · Écart reporté (si ≠ 0) · **Deux colonnes** : « Mouvements du jour » (journal filtré sur la journée) | « Dernier comptage » (date, compteur, billetage replié, résultat) · **Section** : engagements détaillés (opérations approuvées non remises) |
| Composants | `Montant` display, `CarteKPI`, `BadgeStatut` (journée), `Tableau` compact, `GrilleBilletage` (lecture), `AlerteEnLigne` |
| Informations | Solde théorique ; engagements ; disponible = solde − engagements (alerte si < 0 : « Les remises approuvées dépassent le solde ») ; avances ouvertes ; écart reporté et lien vers l'écart ; dernier comptage ; seuil d'alerte |
| Actions 🔒 | CAI : « Lancer la clôture du jour » (si la journée a des mouvements) · N2/N3/CTL : « Comptage inopiné » · Tous : « Voir le journal », « Exporter la situation (PDF) » |
| Validations | Lancer la clôture : désactivé si aucune journée avec mouvement, si une clôture est déjà en cours ou si une modale de remise est ouverte |
| États | Aucune écriture encore (avant reprise) : état vide « La caisse n'est pas encore ouverte. Reprise d'ouverture à effectuer » (CAI/N3) |
| Interactions | Clic sur un montant → liste correspondante ; la situation se met à jour après chaque écriture |

---

### SCR-04 — Approvisionnement

| Rubrique | Spécification |
|---|---|
| Finalité | Enregistrer une entrée de fonds en caisse en deux temps : confirmation, puis réception (AJ-06) |
| Profils | CAI (saisie, réception) · N1+ (confirmation) · lecture : N2, N3, CTL, CPT |
| Structure | **Liste** (PageListe) : onglets Brouillons · À confirmer · À recevoir · Reçus · Rejetés · Annulés. **Formulaire** (PageFormulaire). **Détail** (PageDetail) |
| Formulaire — champs | Provenance* (`SelectTiers` filtré sur BANQUE / DIRECTION / AUTRE) · Référence externe (n° de chèque, de retrait) · Montant* · Date de l'événement* · Motif* · Pièce de provenance (`ZoneJustificatif`, **recommandée**) |
| Panneau contextuel | Solde actuel ; solde prévisionnel après réception ; niveau de confirmation requis selon le plafond APP |
| Actions | CAI : Enregistrer le brouillon · Soumettre pour confirmation · Abandonner. N1+ : **Confirmer** (M5), Rejeter / Renvoyer (M2). CAI, après confirmation : **« Fonds reçus »** (M3 : montant = montant confirmé, verrouillé) |
| Validations | Montant > 0 ; tiers actif ; date ≤ aujourd'hui ; confirmateur ≠ auteur ; montant reçu = montant confirmé (AJ-11) |
| Erreurs | Pas de pièce : avertissement non bloquant « Il est recommandé de joindre la pièce de provenance » · Montant reçu différent : le champ est verrouillé ; aide « Si le montant reçu diffère, rejetez puis ressaisissez l'approvisionnement » |
| Succès | Toast « Approvisionnement AP-2026-000012 reçu — écriture n° 50 — solde : 915 000 FCFA » ; bouton « Imprimer le bon d'approvisionnement » (DOC-E) |
| Interactions | Depuis le bandeau « Solde bas » → formulaire prérempli ; après confirmation, l'opération apparaît dans « Remises et réceptions » du caissier |

---

### SCR-05 — Enregistrement d'une dépense

| Rubrique | Spécification |
|---|---|
| Finalité | Enregistrer une dépense appuyée sur un **justificatif externe** (facture, ticket) |
| Profils | Création : CAI, N1, N2, N3 · Approbation : N1+ selon plafond · Lecture : CTL, CPT |
| Structure | Liste (onglets par statut) · Formulaire · Détail |
| Formulaire — ordre | **1. Justificatif*** (`ZoneJustificatif` en tête, obligatoire avant soumission) · **2. Fournisseur*** (`SelectTiers`) · N° de facture · Date de la facture* · **3. Montant*** · Catégorie de dépense* · Libellé* · Motif* |
| Panneau contextuel | Aperçu du justificatif (miniature cliquable) ; solde actuel et disponible ; « Sera approuvé par : … » ; alerte de doublon |
| Actions | Enregistrer le brouillon · Soumettre · Abandonner ; approbateur : Approuver (M5) / Rejeter / Renvoyer / Transmettre ; CAI : « Fonds remis » (M3, montant verrouillé = approuvé, A-06) |
| Validations | Justificatif présent et non utilisé ailleurs (INV-17) ; date ≤ aujourd'hui ; montant > 0 ; catégorie active ; approbateur ≠ auteur |
| Erreurs | « Ce justificatif est déjà rattaché à DJ-2026-000298 » (bloquant) · « Une facture n° 1452 de ce fournisseur existe déjà (DJ-2026-000301) » (avertissement avec confirmation motivée, V-06-02) · « Solde actuel insuffisant pour cette dépense » (avertissement à la saisie ; blocage à la remise) |
| Succès | Soumission : toast + n° DJ ; remise : toast avec n° d'écriture + « Imprimer le bon de dépense » (DOC-D) |
| Interactions | La remise partielle n'est **pas proposée** pour une dépense (A-06) ; si le solde est insuffisant à la remise, M4 propose uniquement « Demander un approvisionnement » |

---

### SCR-06 — Création d'une autorisation de sortie

| Rubrique | Spécification |
|---|---|
| Finalité | Créer une sortie d'argent sans justificatif externe : **sortie définitive** ou **avance à régulariser** (D-03) |
| Profils | Création : CAI, N1, N2, N3, DEM (pour lui-même) · Approbation : N1+ |
| Structure | Formulaire en 4 sections + panneau contextuel |
| Section 1 — Nature | `ChoixCarte` : **Sortie définitive** (« Dépense close dès la remise ; aucun justificatif externe requis ») / **Avance à régulariser** (« Fonds confiés, à justifier avant l'échéance ; le reliquat est restitué »). Choix obligatoire, modifiable jusqu'à la remise |
| Section 2 — Bénéficiaire | `SelectTiers`* (DEM : prérempli et verrouillé) |
| Section 3 — Montant et objet | Montant* · Catégorie de dépense* · Libellé* · Motif* · **Avance** : Échéance de régularisation* (par défaut : aujourd'hui + délai paramétré) |
| Section 4 — Pièces | Pièces complémentaires facultatives (ordre de mission…) |
| Panneau contextuel | Solde et disponible · Niveau d'approbation requis · **Avance** : `PanneauEligibilite` — ✓/✗ « Aucune avance échue », ✓/✗ « Aucune avance en litige », `JaugeEncours` (encours actuel + cette demande / plafond) |
| Actions | Enregistrer le brouillon · Soumettre · Abandonner · **Avance bloquée** : « Demander une dérogation » (ouvre un tiroir : type prérempli, motif*) puis « Soumettre avec dérogation demandée » |
| Validations | Éligibilité n° 1 (D-10) ; montant > 0 ; échéance > aujourd'hui ; tiers actif |
| Erreurs | Inéligible sans dérogation : bouton Soumettre désactivé avec info-bulle « Bénéficiaire inéligible : voir le panneau » · Dérogation refusée : alerte en ligne avec le motif |
| Succès | Toast « Autorisation AS-2026-000120 soumise — en attente d'approbation N1 » → détail |
| Détail (après approbation) | Bouton **« Imprimer l'autorisation »** (original, une seule fois, avant la remise — DOC-A) ; `CircuitApprobation` |
| Interactions | Changer de nature fait apparaître ou disparaître l'échéance et le panneau d'éligibilité ; l'éligibilité est recalculée à chaque changement de bénéficiaire ou de montant |

---

### SCR-07 — Remise effective des fonds (et réceptions)

| Rubrique | Spécification |
|---|---|
| Finalité | Écran de travail du caissier : **exécuter** les opérations approuvées. C'est le seul endroit (avec les restitutions) où l'on crée des sorties ou entrées d'espèces ✚ |
| Profils | **CAI / CAS uniquement** (PR-04) |
| Structure | **Gauche (5 col.)** : file « À remettre / à recevoir » (approuvées), triée par date d'approbation, filtres par type ; indicateur d'expiration proche · **Droite (7 col.)** : panneau d'exécution de l'opération sélectionnée |
| Panneau d'exécution | En-tête : n°, type, `BadgeStatut`, bénéficiaire, catégorie, approuvé par / le, expire le · `ListeCleValeur` : montant demandé, **montant approuvé** · **Montant à remettre** (`InputMontant` : prérempli = approuvé ; **éditable seulement pour AUT et RBF**, verrouillé pour DEP et APP) · si inférieur : **Motif de remise partielle*** + ligne « Non remis (libéré définitivement) : 20 000 FCFA » · **Signataire*** (nom, prérempli avec le bénéficiaire) · case « Le bénéficiaire a signé l'autorisation imprimée » (AUT) · `ApercuSolde` · **Avance** : rappel de l'échéance, `PanneauEligibilite` (contrôle n° 3) |
| Prérequis visibles | AUT : l'original a-t-il été imprimé ? Sinon, bouton « Imprimer l'autorisation » avant de pouvoir remettre (🟡 bloquant) |
| Action principale | **« Remettre 80 000 FCFA »** / **« Recevoir 500 000 FCFA »** → modale M3 |
| Validations | 0 < montant ≤ approuvé ; motif si partiel ; solde suffisant (vérification en temps réel, et définitive côté serveur) ; journée ouverte ; pas de clôture en cours ; éligibilité (avance) |
| Erreurs | Codes M08 (§ 8.3) en M4 ; `SOLDE_INSUFFISANT` sur AUT/RBF propose « Remettre partiellement (au plus X FCFA) », qui préremplit le montant ; opération entre-temps expirée ou retirée : message et retrait de la file |
| Succès | Toast avec n° d'écriture et nouveau solde ; l'opération sort de la file ; actions : « Imprimer la pièce mise à jour », « Opération suivante » |
| États | File vide : « Aucune opération à remettre. » · Journée close / clôture en cours : panneau grisé avec le bandeau correspondant |
| Interactions | Sélectionner une ligne charge le panneau ; une **nouvelle clé d'idempotence** est générée à l'ouverture de chaque modale M3 ; le solde de l'en-tête et l'aperçu se mettent à jour après chaque remise |

---

### SCR-08 — Gestion des avances

| Rubrique | Spécification |
|---|---|
| Finalité | Suivre les avances jusqu'à leur régularisation (D-03, D-08, D-10, D-21) |
| Profils | CAI (dépôts, restitutions), N1+ (validations), N2/N3 (litige), CTL/CPT (lecture), DEM (ses avances) |
| **Liste** | Onglets : En cours · **Échues** · **En litige** · À valider · Régularisées · Annulées · Toutes. Colonnes : n° · bénéficiaire · remise le · échéance (rouge si dépassée, avec « +5 j ») · montant avancé · justifié · restitué · **solde** · statut + badge dérivé. Filtres : bénéficiaire, service, ancienneté (tranches RP-21). Totaux en pied |
| **Détail — en-tête** | N° (lien vers l'autorisation d'origine) · bénéficiaire · badges · **Bloc chiffres** : A avancé · J justifié · R restitué · C complément · **Solde restant** (grand) · `BarreSoldeAvance` · échéance |
| **Détail — onglets** | Dépôts (liste, statut, lignes) · Justificatifs (toutes les lignes, avec statut et visionneuse) · Mouvements (écritures AVA, RES, RBF liées) · Notes · Relances · Historique (`LigneDeVie`) |
| Actions 🔒 | CAI : **Nouveau dépôt** · **Enregistrer la restitution du reliquat** (→ SCR-09 prérempli, montant max = solde) · **Demander un complément** (si J > A, → RBF prérempli) · Ajouter une note. N1+ : Accepter / refuser des lignes · **Valider la régularisation** (si solde = 0). N2/N3 : **Mettre en litige** (si échue, M2). CAI/N1/N2 : Demander l'annulation (→ SCR-11, avec pré-contrôle) |
| **Formulaire de dépôt** (tiroir large ou page) | Présenté par* · lignes de justificatifs (pour chacune : document*, fournisseur*, n° de pièce*, date*, montant*, catégorie*) · ajout de lignes · **solde provisoire recalculé en direct** · option « Le bénéficiaire restitue aussi des espèces » → enchaîne sur la restitution |
| Validations | Document non utilisé ailleurs ; date de pièce ≥ date de remise (V-06-05) ; reliquat ≤ solde ; validation seulement si solde = 0 et aucun dépôt en attente |
| ✅ Absences volontaires | **Aucun** bouton « Convertir en dépense » (D-08) ni « Régularisation externe » (D-21). Une procédure externe (retenue sur salaire) se note via « Ajouter une note » de nature *Procédure externe* ; un texte d'aide l'explique |
| Erreurs | Avance régularisée : dépôts désactivés · Justificatif refusé : la ligne passe en « Refusé » avec motif, le solde augmente |
| Succès | Toasts dédiés ; passage automatique à « Régularisation à valider » quand le solde atteint 0, avec notification au valideur |
| Interactions | Survol d'un segment de `BarreSoldeAvance` → détail ; clic sur un mouvement → détail de l'écriture ; « Imprimer la fiche d'avance » (DOC-F) |

---

### SCR-09 — Restitutions et remboursements

| Rubrique | Spécification |
|---|---|
| Finalité | Gérer deux opérations de **sens opposés** (D-02), clairement séparées (UX-02) |
| Structure | En-tête de page + **deux onglets** : « ↓ Restitutions en caisse — entrées » · « ↑ Remboursements de frais — sorties ». Chaque onglet a sa liste, son bouton « Nouveau » et son formulaire ; `TagSens` sur chaque ligne |
| **Restitution — formulaire** | `ChoixCarte` : **Reliquat d'avance** / **Autre restitution**. Reliquat : recherche de l'avance (par bénéficiaire ou n°) → affichage du solde de l'avance ; montant* (≤ solde). Autre : personne qui restitue*, motif*, opération de référence (facultative, A-17), montant*. Signataire* |
| Restitution — action | Pas d'approbation (AJ-09) : **« Recevoir 10 000 FCFA »** → M3 directement |
| Restitution — succès | Toast avec n° RC et n° d'écriture ; **impression du reçu proposée** (DOC-B) ; si l'avance atteint un solde nul : « L'avance est prête pour validation » |
| **Remboursement — formulaire** | Bénéficiaire* · justificatifs* (`ZoneJustificatif`, une ou plusieurs lignes) · date de la dépense* · montant* · catégorie* · motif* · option « Complément d'une avance » (sélection de l'avance ; montant max = J − A − C) |
| Remboursement — circuit | Soumettre → approbation N1+ → remise dans SCR-07 (remise partielle possible) |
| Validations | Restitution : montant ≤ solde de l'avance ; avance non régularisée ni annulée. Remboursement : justificatif obligatoire ; dépense de plus de 30 jours → alerte « La demande sera transmise au responsable financier (N2) » (A-21) |
| Erreurs | « Le montant dépasse le solde de l'avance (10 000 FCFA) » · « Justificatif déjà utilisé » |
| Interactions | Depuis SCR-08, les boutons « Restitution du reliquat » et « Complément » ouvrent l'onglet et le formulaire préremplis |

---

### SCR-10 — Journal de caisse

| Rubrique | Spécification |
|---|---|
| Finalité | Consulter le registre **inaltérable** des mouvements réels d'espèces (D-07) |
| Profils | CAI, N2, N3, CTL, CPT |
| Structure | En-tête : titre, **indicateur d'intégrité** (« Chaînage vérifié le 28/11 à 06:00 » ✓ ou alerte) · barre de filtres · tableau · totaux |
| Colonnes | N° · Date de comptabilisation · Date de l'événement (si différente, icône info) · Type (code + libellé) · Pièce (lien) · Tiers · Libellé · **Entrée** · **Sortie** · **Solde** · Utilisateur · indicateur « Annulée par n° 45 » ou « Annule n° 44 » |
| Filtres | Période · type d'écriture · tiers · catégorie · utilisateur · entrées / sorties · montant |
| Totaux | Solde d'ouverture de la période · Σ entrées · Σ sorties · solde de fin |
| Actions 🔒 | Consulter le détail d'une écriture (tiroir : toutes les colonnes, source, empreintes en `mono`, lien vers l'annulation) · « Demander l'annulation » (depuis le détail, CAI/N1/N2) · Exporter (PDF, Excel) · Imprimer le brouillard du jour (RP-02) |
| ✅ Absences volontaires | **Aucune** action de modification, de suppression ni de saisie directe ; aucune case à cocher d'action groupée |
| États | Écriture annulée : ligne en `neutral-500` avec icône `rotate-ccw` (le montant reste lisible et **compté**) ; écriture ANN : libellé « Annulation de l'écriture n° … » |
| Interactions | Clic sur la pièce → détail de l'opération ; clic sur « Annulée par » → écriture ANN ; pagination côté serveur |

---

### SCR-11 — Annulations et corrections

| Rubrique | Spécification |
|---|---|
| Finalité | Demander, valider et suivre les contre-passations ; corriger une erreur par **annulation + ressaisie** (UX-03) |
| Profils | Demande : CAI, N1, N2 (OUV/ECM/ECE : N2) · Validation : N1+ (OUV/ECM/ECE : N3) · Lecture : CTL, CPT |
| **Liste** | Onglets : À valider · Validées · Refusées · Retirées. Colonnes : n° AN · écriture cible (n°, type, montant) · pièce d'origine · demandeur · motif (tronqué) · date · statut |
| **Demande — point d'entrée** | Bouton « Demander l'annulation » sur le détail d'une opération comptabilisée ou d'une écriture → modale M2 enrichie : rappel de l'écriture, **effet sur le solde** (`ApercuSolde`), motif*, option « **Ressaisir une opération corrigée** » |
| **Pré-contrôles affichés** | Cible d'entrée : ✓/✗ « Solde suffisant pour annuler cette entrée » (RG-36) · **Avance** : liste des éléments bloquants avec lien et action (« Annuler la restitution RC-… », « Détacher 3 justificatifs », « Retirer le dépôt n° 2 ») (A-01) · Avance régularisée : message Q-43 |
| **Validation** | Détail de la demande : écriture cible, pièce d'origine (aperçu), motif, demandeur, `ApercuSolde` · actions : **« Valider l'annulation »** (M3 : « Cette action crée l'écriture inverse de 45 000 FCFA ») · « Refuser » (M2) |
| **Correction (assistant)** | Étape 1 : choisir l'opération erronée · Étape 2 : demande d'annulation (motif) · Étape 3 : **copie préremplie** de l'opération à corriger (formulaire normal, lien « corrige » conservé) · Étape 4 : récapitulatif. La nouvelle opération suit son circuit normal |
| Validations | Valideur ≠ demandeur et ≠ approbateur d'origine (PR-02) ; plafond ANNULATION ; une seule demande active par écriture |
| Erreurs | « Une demande d'annulation est déjà en cours pour cette écriture (AN-2026-000006) » · pré-contrôles non satisfaits : bouton Valider désactivé avec la liste |
| Succès | Toast « Écriture n° 45 (annulation) enregistrée » ; l'opération d'origine affiche le badge « Annulée » |
| Interactions | Toutes les pièces d'origine affichent un lien vers leur annulation, et inversement |

---

### SCR-12 — Clôture de caisse

| Rubrique | Spécification |
|---|---|
| Finalité | Arrêter la caisse : clôture **quotidienne** (comptage obligatoire) et **périodique** (consolidation) ; niveaux **provisoire / définitive** (D-09, D-13, D-19) |
| Profils | CAI (lancement, comptage, préparation) · N2/N3 (définitive avec écart, validation des périodiques) · CTL, CPT (lecture) |
| **Liste** | Onglets : Quotidiennes · Périodiques. Colonnes : n° · période · statut · solde théorique · solde physique · écart · réserves · préparée par · PV. **Frise chronologique** des dernières journées (pastilles colorées par statut), qui rend visible la règle de chronologie (S-14) |
| **Assistant de clôture quotidienne** (`Etapes`) | **1. Pré-contrôles** : journées couvertes (depuis la dernière clôture, D-19) · opérations approuvées non remises (information) · confirmation « Les remises seront suspendues pendant la clôture » → **Démarrer** (T-C01) · **2. Billetage** : `GrilleBilletage` (billets puis pièces), total en direct, témoin (facultatif) · **3. Résultat** : solde théorique figé · solde physique · écart brut · écart reporté · **écart nouveau** (grand, avec `TagSens` manquant/excédent) · **4a. Sans écart** → récapitulatif → **« Clôturer définitivement »** · **4b. Avec écart** → explication du caissier* + réserves* → **« Clôturer provisoirement avec réserve »** (crée l'écart) · **5. PV** : aperçu DOC-H, impression |
| Interruption | « Abandonner la clôture » possible avant la validation du comptage (T-C02) ; une clôture en cours est reprise là où elle s'est arrêtée |
| **Clôture provisoire → définitive** | Sur le détail : bloc « Conditions » avec ✓/✗ (écarts traités, clôture précédente définitive) ; bouton N2/N3 **« Clôturer définitivement »** actif seulement si tout est ✓ |
| **Clôture périodique** | Formulaire : périodicité, période · consolidation affichée (tableau par journée, totaux par type, écarts, avances, dérogations, annulations) · comptage facultatif · « Arrêter (provisoire) » ou « Soumettre pour validation » ; N2/N3 : « Valider » (si toutes les journées sont définitives) |
| Validations | Quantités ≥ 0, entières ; explication et réserves obligatoires si écart ; chronologie ; validation N2 ≠ préparateur |
| Erreurs | « Une clôture est déjà en cours (CQ-…) » · « Aucune journée avec mouvement à clôturer » · « La clôture du 26/11 n'est pas définitive : cette clôture restera provisoire » |
| Succès | Toast + PV disponible ; bandeau de journée mis à jour |
| Interactions | Saisie du billetage au clavier (Tab passe à la quantité suivante, total recalculé) ; les journées sans mouvement n'apparaissent pas |

---

### SCR-13 — Gestion des écarts

| Rubrique | Spécification |
|---|---|
| Finalité | Conduire la procédure constat → explication → investigation → décision → régularisation (D-05, D-15) |
| Profils | CAI (explication, saisie des corrections, exécution) · N2/N3 (investigation, décision) · CTL (investigation, lecture) |
| **Liste** | Onglets : En cours · Régularisés · Résolus. Colonnes : n° EC · date du comptage · contexte (clôture, passation, inopiné) · sens · montant · statut · ancienneté · constaté par |
| **Détail — structure** | En-tête : n°, sens, **montant**, statut · `Etapes` reprenant le cycle (constaté → … → régularisé) · Bloc **Comptage** (billetage, théorique, physique, écarts) · Bloc **Explication** · Bloc **Investigation** (investigateur, constats, conclusions) · Bloc **Corrections** (`ecart_correction` : opérations ou annulations liées, impact ; **montant à régulariser recalculé**) · Bloc **Décision** · `LigneDeVie` |
| Mention fixe | Encadré d'information : « Un écart ne constitue pas, en soi, une dette du caissier. » (D-15) |
| Actions 🔒 | CAI : Expliquer · **Rattacher une correction** (choisir une opération ou une annulation comptabilisée) · Exécuter la régularisation (après décision). N2/N3 : **Ordonner une investigation** (choix de l'investigateur) · Proposer une décision · **Décider** (M5 : nature*, montant à régulariser calculé, commentaire* ; **« Personne responsable »** n'apparaît que pour la nature *Responsabilité d'une personne*) · N2 limité au seuil, sinon « Transmettre à la Direction » |
| Exécution | **« Régulariser : sortie de 5 000 FCFA (manquant) »** → M3 → écriture ECM/ECE datée du jour ; ou « Constater la résolution » si le montant à régulariser = 0 |
| Validations | Décideur ≠ constatant et ≠ investigateur (V-07-01) ; seuil N3 ; corrections uniquement sur des opérations ou annulations comptabilisées |
| Succès | Toast ; PV d'écart (DOC-G) ; si la clôture d'origine peut devenir définitive : alerte « La clôture CQ-… peut maintenant être clôturée définitivement » avec lien |
| Interactions | Rattacher une correction met à jour immédiatement le montant à régulariser ; une responsabilité suivie d'un remboursement → lien « Enregistrer une restitution » (SCR-09, autre restitution, référence = écart) |

---

### SCR-14 — Rapports et historiques

| Rubrique | Spécification |
|---|---|
| Finalité | Produire les 30 rapports du catalogue (doc 05 § 3) et consulter les historiques et l'audit |
| Profils | Selon le rapport (doc 05) ; N1 limité à son service |
| Structure | **Onglet Rapports** : catalogue en cartes, regroupées par famille (Journal et soldes · Dépenses · Avances · Contrôle · Audit et comptabilité) ; code, titre, description, formats · **Écran de rapport** : filtres en haut (période obligatoire), aperçu tabulaire ou graphique, totaux, boutons « Exporter PDF / Excel » · **Onglet Historique** : recherche d'un objet par n° → `LigneDeVie` complète ; journal des actions (filtres : utilisateur, type d'événement, période) · **Onglet Audit** (CTL, N3) : connexions, contrôle d'intégrité (lancer, historique des résultats) |
| Composants | Cartes de catalogue, `BarreFiltres`, `Tableau`, `Graphique`, `LigneDeVie` |
| Validations | Période obligatoire ; plage maximale pour l'écran (🟡 1 an), l'export n'étant pas limité |
| États | Génération longue : indicateur de progression, puis notification « Votre export est prêt » ; aucun résultat : état vide |
| Succès | Fichier téléchargé ; export tracé dans l'historique |
| Interactions | Lien direct d'une ligne de rapport vers l'objet ; filtres mémorisés par rapport |

---

### SCR-15 — Gestion des utilisateurs

| Rubrique | Spécification |
|---|---|
| Finalité | Administrer les comptes, profils, délégations, sans aucune action financière (ADM) |
| Profils | ADM ; N1+ pour « Mes délégations » |
| **Liste** | Colonnes : nom · identifiant · fonction / service · profils actifs (puces) · statut · MFA (✓/✗) · dernière connexion. Filtres : profil, statut, service |
| **Détail** | Onglets : Informations · **Affectations** (profil, période, périmètre, motif) · Délégations · Sécurité (MFA, réinitialisation, verrouillage) · Historique |
| Actions | Créer un utilisateur · Modifier les informations · **Ajouter une affectation** (tiroir) · Terminer une affectation · Suspendre · **Désactiver** (jamais supprimer, RG-56) · Réinitialiser le mot de passe / la MFA · Créer une délégation |
| Validations | Identifiant et courriel uniques · **incompatibilités PR-05** vérifiées en direct (« Cet utilisateur est Caissier du 01/11 au 31/12 : il ne peut pas être Responsable de service sur la même période ») · MFA obligatoire pour les profils financiers · délégation : délégataire compatible, période valide |
| Erreurs | Messages d'incompatibilité bloquants ; dernier ADM actif : désactivation interdite (🟡) |
| Succès | Toast ; changement tracé |
| Interactions | Suspendre un utilisateur révoque ses délégations (PR-10) : une modale M1 l'annonce |

---

### SCR-16 — Paramètres

| Rubrique | Spécification |
|---|---|
| Finalité | Configurer l'entreprise, la caisse, les plafonds, les délais et les référentiels, avec historique daté |
| Profils | ADM ; CPT pour les catégories de dépenses |
| Structure | Menu secondaire à gauche : **Entreprise** · **Caisse** · **Plafonds d'approbation** · **Délais et seuils** · **Avances** (délai, encours par défaut) · **Catégories de dépenses** · **Billetage** · **Modèles d'impression** · **Règles fixes** |
| Plafonds | Matrice éditable profils (N1, N2, N3) × types (APP, DEP, SOD, AVA, RBF, Annulation, Écart, Dérogation) ; « illimité » par case à cocher ; contrôle N1 ≤ N2 ≤ N3 ; **date d'effet*** et **motif*** à l'enregistrement ; mention « La Direction sera notifiée » (V-04-02) |
| Délais et seuils | Liste des paramètres (doc 06 § A11) : valeur, unité, valeur en vigueur, date d'effet, historique (tiroir) |
| Catégories | Arbre ; code, libellé, compte comptable, statut ; catégories réservées (perte / excédent de caisse) non modifiables |
| Billetage | Valeurs faciales par type ; une valeur déjà utilisée peut seulement être désactivée |
| **Règles fixes** (lecture seule) | Encadré : « Le solde de la caisse ne peut jamais devenir négatif. Cette règle n'est pas paramétrable. » (D-11, UX-06) · « Une écriture comptabilisée ne peut être ni modifiée ni supprimée. » · « Une seule remise par opération. » |
| Validations | Valeurs numériques positives ; date d'effet ≥ aujourd'hui (🟡) ; cohérence des plafonds |
| Succès | Toast « Paramètre enregistré, applicable à partir du … » |
| Interactions | Toute modification affiche « Valeur actuelle → nouvelle valeur » avant l'enregistrement (M1) |

---

## 16. Écrans complémentaires

Nécessaires pour couvrir les modules existants (UX-04). Ils réutilisent les gabarits.

| Code | Écran | Finalité et contenu principal | Profils |
|---|---|---|---|
| **SCR-C01** | **À approuver** | File unifiée des objets en attente de décision (opérations, régularisations, annulations, dérogations, décisions d'écart) ; colonnes : type, n°, demandeur, montant, ancienneté ; détail en tiroir avec pièces et `CircuitApprobation` ; actions Approuver (M5) / Rejeter / Renvoyer / Transmettre ; objets hors plafond marqués « À transmettre » ; objets créés par l'utilisateur **exclus** (PR-01) | N1, N2, N3 |
| **SCR-C02** | Détail générique d'une opération | Gabarit `PageDetail` commun à APP, DEP, AUT, RES, RBF : bloc montants (demandé / approuvé / remis / non remis), `CircuitApprobation`, onglets Informations · Pièces · Mouvement · Historique ; actions selon le statut et le profil | Selon le type |
| **SCR-C03** | **Dérogations** | Liste (statut, type, bénéficiaire, opération, demandeur, validité) ; détail avec la situation du bénéficiaire au moment de la demande ; Accorder (validité) / Refuser / Révoquer | CAI, N1 (demande) ; N2, N3 (décision) ; CTL |
| **SCR-C04** | **Passation de caisse** | Assistant : caissiers sortant et entrant · comptage contradictoire (`GrilleBilletage`, témoin obligatoire) · écart éventuel (création) · réserves · éléments transmis (avances ouvertes, engagements) · signatures · PV DOC-J | CAI, N1+ |
| **SCR-C05** | **Tiers** | Liste et fiche (type, matricule, service, plafond d'encours spécifique, statut) ; onglets : opérations, avances, encours | CAI, ADM |
| **SCR-C06** | **Centre de notifications** | Panneau depuis la cloche + page complète ; filtres (à faire, informations, alertes) ; marquer comme lu ; lien vers l'objet | Tous |
| **SCR-C07** | Mon profil et sécurité | Informations, profils et périodes, délégations reçues et données, MFA, changement de mot de passe | Tous |
| **SCR-C08** | **Vérification d'une pièce** | Saisie ou lecture du QR code → résultat (authentique, statut actuel, annulée, inconnue) | Tous les profils connectés |
| **SCR-C09** | Comptage inopiné | Version courte de l'assistant de clôture (étapes 2 et 3), sans clôture ; un écart crée un dossier SCR-13 | N2, N3, CTL |
| **SCR-C10** | Reprise d'ouverture | Assistant : solde de l'ancien fichier, comptage initial, écart de reprise, avances en cours reprises (V-05-03), validation N3, PV DOC-K | CAI (préparation), N3 |

---

## 17. Organisation du fichier Figma et prototypage

### 17.1 Pages du fichier

| Page | Contenu |
|---|---|
| `00 · Couverture` | Nom, version, statut, liens vers les documents 01 à 08 |
| `01 · Fondations` | Variables (couleurs, espacements, rayons), styles typographiques, grille, icônes utilisées, élévation |
| `02 · Composants` | Tous les composants du § 14, avec variantes et propriétés, sur des planches par famille |
| `03 · Gabarits` | Coquille, PageListe, PageDetail, PageFormulaire, PageAssistant, PageVisionneuse |
| `04 · Écrans — Caisse` | SCR-02, 03, 07, 10 |
| `05 · Écrans — Opérations` | SCR-04, 05, 06, 09, C02 |
| `06 · Écrans — Avances` | SCR-08, C03 |
| `07 · Écrans — Contrôle` | SCR-11, 12, 13, C04, C09 |
| `08 · Écrans — Analyse et administration` | SCR-14, 15, 16, C05, C10 |
| `09 · Écrans — Transverses` | SCR-01, C01, C06, C07, C08, modales M1 à M5, documents imprimés (DOC-A à DOC-K) |
| `10 · Prototypes` | Parcours cliquables (§ 17.3) |
| `99 · Archives` | Versions écartées |

### 17.2 Conventions

| Sujet | Règle |
|---|---|
| Cadres (frames) | 1440 × 900 (référence) ; variantes 1280 pour les écrans denses (journal, billetage) |
| Nommage des écrans | `SCR-07 · Remise · Panneau · Remise partielle` / `… · Erreur solde insuffisant` / `… · Succès` |
| Nommage des composants | `Famille/Composant` (ex. `Données/Montant`, `Retour/Toast`) ; propriétés en français |
| États obligatoires par écran | Nominal · Vide · Chargement · Erreur · Succès · **Variante par profil** quand le contenu change (tableau de bord, détail avec actions) · Lecture seule (objet comptabilisé) |
| Données d'exemple | Montants FCFA réalistes, noms fictifs, n° de pièces au format réel, mêmes jeux de données d'un écran à l'autre (ex. avance AS-2026-000120 de K. Traoré : approuvé 100 000, remis 80 000) |
| Auto-layout | Partout ; aucune position absolue sauf superpositions |
| Annotations | Calque « Notes » sur chaque écran : renvois aux règles (ex. « D-16 », « RG-06 ») et aux codes de refus |

### 17.3 Parcours à prototyper

| # | Parcours | Écrans |
|---|---|---|
| F-01 | Autorisation (avance) → approbation N1 → impression → **remise partielle** → toast | SCR-06 → C01 → C02 → SCR-07 → M3 |
| F-02 | Remise refusée pour **solde insuffisant** → remise partielle proposée | SCR-07 → M4 → M3 |
| F-03 | **Régularisation d'avance** : dépôt de justificatifs → restitution du reliquat → validation | SCR-08 → SCR-09 → SCR-08 → C01 |
| F-04 | Demande d'avance **bloquée** (avance échue) → dérogation → accord N2 → soumission | SCR-06 → C03 → SCR-06 |
| F-05 | **Clôture quotidienne avec écart** → provisoire → décision → régularisation → définitive | SCR-12 → SCR-13 → M3 → SCR-12 |
| F-06 | **Annulation d'une avance bloquée** par une restitution → annulation de la restitution → annulation de l'avance | SCR-11 (pré-contrôles) → SCR-09 → SCR-11 |
| F-07 | Correction d'une dépense erronée (annulation + ressaisie) | SCR-10 → SCR-11 (assistant) → SCR-05 |
| F-08 | Connexion avec MFA → tableau de bord CAI | SCR-01 → SCR-02 |

### 17.4 Passage au développement

- Les variables Figma portent les **mêmes noms** que les tokens du § 13 (pour une correspondance directe dans le front-end).
- Chaque composant Figma documente : propriétés, états, règles d'usage, interdits (ex. « `BoutonFinancier` : jamais plus d'un par écran »).
- Le mode d'inspection de Figma (ou Dev Mode) sert à transmettre les mesures ; ce document reste la référence fonctionnelle.

---

## 18. Accessibilité et rédaction

### 18.1 Accessibilité (WCAG 2.1 AA)

| Règle | Détail |
|---|---|
| Contraste | Texte ≥ 4,5:1 ; grands textes et éléments d'interface ≥ 3:1 |
| Couleur | Jamais seule porteuse de sens : badges = icône + libellé ; écarts = libellé « Manquant / Excédent » |
| Clavier | Tout est accessible au clavier ; ordre logique ; anneau de focus visible ; Échap ferme les superpositions ; **aucun raccourci clavier pour les actions financières** |
| Cibles | ≥ 32 px (bureau), 40 px pour les actions principales |
| Lecteurs d'écran | Libellés explicites ; montants lus en entier (« quatre-vingt mille francs CFA ») ; toasts annoncés (région « live ») ; modales avec focus piégé |
| Animations | Discrètes ; désactivées si l'utilisateur le demande |

### 18.2 Rédaction de l'interface

| Règle | Exemple |
|---|---|
| Vouvoiement, phrases courtes | « Joignez le justificatif de la dépense. » |
| Boutons = verbe + objet | « Remettre 80 000 FCFA », « Valider l'annulation » ; jamais « OK » |
| Montants | `80 000 FCFA` (espace fine insécable, sans décimales) ; « − » typographique pour les écarts |
| Dates et heures | `28/11/2026`, `14:03` ; relatif en complément (« il y a 2 h », « échue depuis 5 j ») |
| Termes métier constants | Reprendre exactement le vocabulaire des documents : *Autorisation de sortie*, *Avance à régulariser*, *Restitution en caisse*, *Remboursement de frais*, *Clôture provisoire avec réserve*, *Écart*, *Dérogation*, *En litige* |
| Messages d'erreur | Ce qui s'est passé + pourquoi + que faire (§ 8.3) |
| Ton des écarts | Neutre, jamais accusateur (D-15) : « Écart constaté », pas « Erreur du caissier » |

---

## 19. Points à valider

| # | Point | Proposition |
|---|---|---|
| V-UX-02 | Couleurs Bethel : vert principal, orange accent ; indigo « engagement » | ✅ Validé (couleurs du logo Bethel) — arbitrage UX-10 à confirmer |
| V-UX-03 | Typographie Inter + JetBrains Mono ; icônes Lucide | Oui |
| V-UX-04 | Impression de l'original de l'autorisation **obligatoire** avant la remise | Oui (bloquant) |
| V-UX-05 | Confirmation financière avec case à cocher + bouton portant le montant | Oui |
| V-UX-06 | Aucune action financière groupée | Oui |
| V-UX-07 | Expiration de session après 15 min d'inactivité | Oui |
| V-UX-08 | Mot de passe oublié : réinitialisation par l'administrateur uniquement | Oui au départ |
| V-UX-09 | Tablette : consultation et approbation ; mobile hors périmètre | Oui |
| V-UX-10 | Nom du produit et logo (UX-08) | ✅ Nom : **CashFlow** ; logo : à fournir |
| V-UX-11 | Reçu de restitution au format A5 | À confirmer |
| V-UX-12 | Vérification en temps réel (plafond, éligibilité, doublons) pendant la saisie | Oui |
