# Gestion de Caisse Interne — Document d'architecture initial

| Élément | Valeur |
|---|---|
| Version | **0.2** — Intégration des orientations métier (retour de validation n° 1) |
| Date | 28/11/2026 |
| Statut | Structure générale **validée** · Orientations métier **intégrées** · Questions résiduelles **en attente** |
| Périmètre | Analyse, architecture fonctionnelle et technique, risques, règles de gestion, découpage en modules |
| Hors périmètre de cette étape | Développement, code, création de la base de données, maquettes d'interfaces |

### Légende utilisée dans ce document

| Marqueur | Signification |
|---|---|
| ✅ **Confirmé** | Exprimé dans le cahier des charges ou validé lors d'un retour |
| 🟡 **Proposé** | Recommandation de l'architecte, cohérente avec le besoin, **à valider** |
| ❓ **À clarifier** | Décision métier qui vous appartient ; aucune option n'a été retenue définitivement |
| ⚠️ **Décision signalée** | Hypothèse prise pour avancer, réversible, **à confirmer explicitement** |

---

## Sommaire

0. [Historique des versions et décisions intégrées](#0-historique-des-versions-et-décisions-intégrées)
1. [Analyse et finalité du projet](#1-analyse-et-finalité-du-projet)
2. [Acteurs et responsabilités](#2-acteurs-et-responsabilités)
3. [Architecture fonctionnelle](#3-architecture-fonctionnelle)
4. [Architecture technique](#4-architecture-technique)
5. [Risques fonctionnels et financiers](#5-risques-fonctionnels-et-financiers)
6. [Règles de gestion indispensables](#6-règles-de-gestion-indispensables)
7. [Modules et sous-modules](#7-modules-et-sous-modules)
8. [Dépendances entre modules](#8-dépendances-entre-modules)
9. [Synthèse : confirmé / à valider](#9-synthèse--confirmé--à-valider)
10. [Questions ouvertes](#10-questions-ouvertes)
11. [Prochaine étape proposée](#11-prochaine-étape-proposée)

---

## 0. Historique des versions et décisions intégrées

### 0.1 Historique

| Version | Date | Objet |
|---|---|---|
| 0.1 | 28/11/2026 | Proposition initiale |
| 0.2 | 28/11/2026 | Validation de la structure générale ; intégration de six orientations métier |

### 0.2 Principes fondamentaux confirmés (v0.2)

| Principe | Statut |
|---|---|
| Journal de caisse inaltérable (ajout seul) | ✅ |
| Comptabilisation unique : une opération ⇒ au plus une écriture de comptabilisation | ✅ |
| Annulation par écriture inverse, jamais par suppression | ✅ |
| Structure générale du document et découpage en modules | ✅ |

### 0.3 Décisions métier intégrées (v0.2)

| # | Orientation | Traduction dans l'architecture | Sections modifiées |
|---|---|---|---|
| **D-01** | L'approbation est distincte de la comptabilisation ; seule la **remise ou la réception effective** des fonds modifie le solde | Cycle de vie confirmé ; l'état *Approuvée* n'a aucun effet sur le solde ; nouvel indicateur « engagements » (approuvé non remis) | 3.2, RG-02, RG-08, M07, M13 |
| **D-02** | Deux notions de remboursement : **restitution en caisse** (entrée) et **remboursement d'un salarié ou d'un tiers** par la caisse (sortie) | Deux types d'opération distincts : *Restitution en caisse* (+) et *Remboursement de frais* (−) | 3.3, 3.4, RG-16, M06 |
| **D-03** | Deux catégories d'autorisation de sortie : **sortie définitive** et **avance à régulariser** ; une seule comptabilisation de la sortie effective dans les deux cas | Nouveau cycle de régularisation des avances, sans nouvelle écriture pour les justificatifs ; seul le reliquat restitué (entrée) ou un éventuel complément versé (sortie) génèrent des écritures, liées à l'avance | 3.5, RG-60 à RG-69, nouveau module M17 |
| **D-04** | Solde négatif **interdit par défaut** | Contrôle bloquant au moment de la comptabilisation de toute écriture sortante, **y compris les annulations d'entrées** | 4.4, RG-06, RG-09, M08 |
| **D-05** | Distinction **solde théorique / solde physique** ; un écart est enregistré, expliqué et validé **avant** toute régularisation comptable | L'écart devient un objet à part entière avec son propre cycle ; aucune écriture tant qu'il n'est pas validé | 3.6, RG-40 à RG-48, M10 |
| **D-06** | Historique conservé des opérations, validations, comptabilisations, annulations et régularisations | Chaque changement d'état est un événement daté, attribué et commenté ; historique chronologique consultable par opération | 3.7, RG-50 à RG-56, M14 |

### 0.4 Conséquences de ces décisions sur les modules

| Module | Conséquence | Nature |
|---|---|---|
| M05 Autorisations de sortie | Ajout de la **catégorie** (définitive / avance), choisie à la création et non modifiable après remise | Modifié |
| M06 | Renommé **Restitutions & remboursements de frais** ; scindé en deux sous-modules de sens opposés | Modifié |
| **M17** | **Nouveau module : Avances & régularisations** (suivi des avances ouvertes, dépôt des justificatifs, reliquat, complément, relances, ancienneté) | **Créé** |
| M08 Journal & solde | Catalogue des types d'écritures étendu ; contrôle « solde non négatif » appliqué à toutes les écritures sortantes | Modifié |
| M07 Circuit de validation | Nouveaux circuits : régularisation d'avance, écart de caisse, remboursement de frais | Modifié |
| M10 Clôture & rapprochement | Sous-module **Écarts de caisse** avec cycle propre (constaté → expliqué → validé → régularisé) | Modifié |
| M12 Rapports | Nouveaux états : avances ouvertes et ancienneté, régularisations, écarts, restitutions, remboursements de frais ; distinction **flux de caisse** / **dépenses par nature** | Modifié |
| M13 Tableau de bord | Nouveaux indicateurs : solde théorique, engagements, solde disponible après engagements, avances en cours, écarts en attente | Modifié |
| M14 Piste d'audit | Historique chronologique par opération (vue « ligne de vie ») | Modifié |
| Ordre des lots | Avances (M17) intégrées au lot 3 ; écarts intégrés au lot 4 | Modifié |

---

## 1. Analyse et finalité du projet

### 1.1 Reformulation

Le logiciel est un **registre de trésorerie physique interne** : il tient la comptabilité d'**une seule caisse d'espèces** appartenant à l'entreprise (« petite caisse » ou « caisse de fonctionnement »).

Il ne vend rien, n'encaisse aucun client et ne facture pas. Il répond à tout moment, de façon **prouvable**, à cinq questions :

1. **Combien** y a-t-il en caisse en théorie (solde théorique), et est-ce conforme au comptage (solde physique) ?
2. **Qui** a fait entrer ou sortir de l'argent, **quand**, **pour quoi**, et **qui l'a autorisé** ?
3. **Sur quelle pièce** repose chaque mouvement (justificatif externe ou autorisation interne générée par le logiciel) ?
4. **Quel argent est sorti sans être encore justifié** (avances en cours) et par qui doit-il être régularisé ?
5. **Qu'est-ce qui a été corrigé, annulé ou régularisé**, par qui, et pourquoi ?

### 1.2 Finalité

> Remplacer le suivi Excel par un **journal de caisse inaltérable**, dans lequel le solde est une **conséquence mécanique** des mouvements effectifs d'espèces, jamais une saisie manuelle, et où chaque sortie d'argent est **autorisée, justifiée (immédiatement ou par régularisation) et traçable** de bout en bout.

### 1.3 Ce que le logiciel apporte par rapport à Excel

| Problème typique avec Excel | Réponse du logiciel |
|---|---|
| Cellules modifiables, lignes supprimables | Journal en ajout seul ; corrections par contre-passation |
| Solde recalculé à la main ou par formule fragile | Solde calculé uniquement à partir des écritures |
| Justificatifs papier dispersés | Justificatifs numérisés et rattachés à l'opération |
| Bons de sortie manuscrits, non numérotés | Autorisations générées, numérotées, imprimables, vérifiables |
| Avances oubliées, jamais régularisées | Suivi des avances ouvertes, ancienneté, relances |
| Écarts de caisse « absorbés » discrètement | Écart enregistré, expliqué, validé avant toute régularisation |
| Aucune séparation des rôles | Droits par rôle, circuit de validation, séparation des tâches |
| Aucune trace de « qui a changé quoi » | Historique complet et horodaté de chaque opération |

### 1.4 Concept central de conception

- **Les opérations métier** ont un **cycle de vie** : brouillon, soumission, approbation ou rejet, puis exécution.
- **Le journal de caisse** est un **grand livre en ajout seul** : il ne reçoit une écriture qu'au moment où **des espèces entrent ou sortent physiquement** (D-01). Une écriture n'est jamais modifiée ni supprimée.
- **Le solde théorique est la somme des écritures du journal.** Le **solde physique** est le résultat d'un comptage ; il ne modifie jamais le journal directement (D-05).

> **Règle d'or** : le journal ne retrace que des **mouvements d'espèces**. Tout ce qui n'est pas un mouvement d'espèces (approbation, impression, rattachement d'un justificatif, régularisation documentaire d'une avance, constat d'écart) est **tracé dans l'historique**, mais **n'écrit pas dans le journal**. C'est ce qui rend la double comptabilisation structurellement impossible.

---

## 2. Acteurs et responsabilités

### 2.1 Acteurs humains

| Acteur | Responsabilités | Statut |
|---|---|---|
| **Caissier** | Saisit les opérations, joint les justificatifs, **remet ou reçoit physiquement les espèces** (déclencheur de la comptabilisation), imprime les autorisations, enregistre les régularisations d'avances, effectue le comptage et constate les écarts. | ✅ |
| **Demandeur / bénéficiaire** | Salarié ou tiers qui demande une sortie, reçoit des fonds, doit régulariser une avance ou restitue de l'argent. Signe les pièces lors des remises et restitutions. | 🟡 compte utilisateur ou simple tiers référencé (Q-05) |
| **Approbateur** (responsable hiérarchique, DAF, gérant) | Approuve ou rejette les sorties selon les plafonds ; valide les annulations, les régularisations d'avances et les **écarts de caisse**. | ✅ (rôle) / 🟡 (plafonds) |
| **Contrôleur / auditeur interne** | Consulte tout en lecture, contrôle les rapprochements et les avances, exporte l'historique. Aucun droit de création. | 🟡 |
| **Direction** | Consultation du tableau de bord et des rapports. | 🟡 |
| **Comptable** | Exporte vers la comptabilité générale ; gère les catégories et l'imputation. | 🟡 (Q-11) |
| **Administrateur fonctionnel** | Gère les utilisateurs, les rôles, les paramètres. **Ne peut pas** saisir ni valider d'opérations financières. | 🟡 |

### 2.2 Acteurs non humains

| Acteur | Rôle |
|---|---|
| **Système** | Calcule le solde, numérote, horodate, génère les écritures, applique les contrôles (dont l'interdiction du solde négatif), produit les PDF. |
| **Tâches planifiées** | Contrôle d'intégrité du journal, relances d'avances en retard, rappels de clôture, sauvegardes. |
| **Logiciel comptable externe** (optionnel) | Destinataire des exports. |

### 2.3 Séparation des tâches 🟡

| Action | Caissier | Approbateur | Contrôleur | Admin |
|---|:-:|:-:|:-:|:-:|
| Créer une dépense / une demande de sortie / une avance | ✔ | ✔ | — | — |
| Approuver une sortie | — | ✔ (si pas l'auteur) | — | — |
| Remettre les fonds (comptabilisation) | ✔ | — | — | — |
| Recevoir des fonds (comptabilisation) | ✔ | — | — | — |
| Enregistrer la régularisation d'une avance | ✔ | — | — | — |
| Valider la régularisation d'une avance | — | ✔ | — | — |
| Constater et expliquer un écart | ✔ | — | — | — |
| Valider un écart | — | ✔ | — | — |
| Annuler une opération comptabilisée | Demande | Valide | — | — |
| Clôturer la caisse | Prépare | Valide | Consulte | — |
| Gérer utilisateurs et rôles | — | — | — | ✔ |
| Consulter l'historique complet | — | Partiel | ✔ | ✔ |

> ⚠️ **Décision signalée** : une même personne ne peut jamais **créer et approuver** la même opération, ni **constater et valider** un même écart. L'assouplissement pour les petites structures reste ouvert (Q-04).

---

## 3. Architecture fonctionnelle

### 3.1 Vue d'ensemble

```mermaid
flowchart TB
  subgraph Entrées["Opérations métier (cycle de vie)"]
    APP[Approvisionnements +]
    DEP[Dépenses justifiées −]
    AUT[Autorisations de sortie −<br/>définitive · avance]
    RES[Restitutions en caisse +]
    RBF[Remboursements de frais −]
  end

  WF[Circuit de validation<br/>approbation ≠ comptabilisation]
  EXE[Exécution physique<br/>remise / réception des espèces]
  COMPTA[Moteur de comptabilisation<br/>unicité · solde ≥ 0 · période ouverte]
  JOURNAL[(Journal de caisse<br/>ajout seul)]
  ST[Solde théorique]

  APP & DEP & AUT & RES & RBF --> WF --> EXE --> COMPTA --> JOURNAL --> ST

  AVA[Avances & régularisations<br/>justificatifs · reliquat · complément]
  AUT -- catégorie avance --> AVA
  AVA -- reliquat --> RES
  AVA -- complément --> RBF

  ANN[Annulations<br/>contre-passation] --> COMPTA

  CPT[Comptage physique] --> SP[Solde physique]
  ST & SP --> ECA[Écarts de caisse<br/>constaté · expliqué · validé]
  ECA -- après validation --> COMPTA
  ECA --> CLO[Clôture & verrouillage]

  DOC[Gestion documentaire]
  DEP & AUT & AVA & RBF -.-> DOC
  JOURNAL --> REP[Rapports & exports]
  ST --> TDB[Tableau de bord]
  HIST[Historique & piste d'audit] -.transverse.- WF & COMPTA & AVA & ECA
```

### 3.2 Cycle de vie d'une opération ✅ (D-01)

```mermaid
stateDiagram-v2
  [*] --> Brouillon
  Brouillon --> Soumise : soumettre
  Brouillon --> Abandonnée : abandonner (brouillon uniquement)
  Soumise --> Brouillon : renvoyer pour correction
  Soumise --> Rejetée : rejeter (motif obligatoire)
  Soumise --> Approuvée : approuver
  Approuvée --> Expirée : délai dépassé sans exécution
  Approuvée --> Rejetée : retrait de l'approbation (motif)
  Approuvée --> Comptabilisée : remise ou réception effective des fonds
  Comptabilisée --> Annulée : contre-passation (motif + validation)
  Rejetée --> [*]
  Abandonnée --> [*]
  Expirée --> [*]
  Annulée --> [*]
```

| État | Impact sur le solde théorique | Modifiable | Supprimable |
|---|---|---|---|
| Brouillon | Non | Oui (modifications historisées) | Oui (abandon tracé) |
| Soumise | Non | Non (sauf renvoi) | Non |
| **Approuvée** | **Non** — apparaît en **engagement** | Non | Non |
| Expirée / Rejetée | Non | Non | Non (conservée) |
| **Comptabilisée** | **Oui — une écriture au journal** | **Jamais** | **Jamais** |
| Annulée | Oui — écriture inverse au journal | Jamais | Jamais |

**Déclencheur de comptabilisation** ✅ : l'action explicite du caissier « **Fonds remis** » (sorties) ou « **Fonds reçus** » (entrées), avec confirmation du montant effectivement remis/reçu, date et, pour les sorties, signature du bénéficiaire.

> ⚠️ **Décision signalée** : le montant comptabilisé est **égal** au montant approuvé. Une remise d'un montant différent n'est pas autorisée ; il faut rejeter et ressaisir (Q-19).

> 🟡 **Cas de l'approvisionnement** : la saisie et la réception sont souvent simultanées. Le circuit peut être raccourci (saisie → confirmation de réception par un second acteur → comptabilisation), sans approbation préalable (Q-20).

### 3.3 Catalogue des opérations

| Opération | Sens | Pièce | Écriture déclenchée par | Statut |
|---|---|---|---|---|
| **Approvisionnement** | + | Pièce de provenance (retrait bancaire, remise de la direction) | Réception effective | ✅ |
| **Dépense justifiée** | − | Justificatif externe obligatoire | Remise effective | ✅ |
| **Autorisation de sortie — définitive** | − | Autorisation générée par le logiciel | Remise effective | ✅ (D-03) |
| **Autorisation de sortie — avance à régulariser** | − | Autorisation générée par le logiciel ; justificatifs ultérieurs | Remise effective (montant avancé) | ✅ (D-03) |
| **Restitution en caisse** | + | Reçu de caisse généré | Réception effective | ✅ (D-02) |
| **Remboursement de frais** (salarié ou tiers) | − | Justificatif externe de la dépense avancée par le bénéficiaire | Remise effective | ✅ (D-02) |
| **Annulation** | Inverse de l'origine | Motif, lien vers l'origine | Validation de l'annulation | ✅ |
| **Régularisation d'écart** | ± | Procès-verbal d'écart | Validation de l'écart | ✅ (D-05) |
| **Écriture d'ouverture** | + | PV de reprise (comptage initial) | Validation de la reprise | 🟡 |

### 3.4 Remboursements : deux opérations distinctes ✅ (D-02)

| | **Restitution en caisse** | **Remboursement de frais** |
|---|---|---|
| Sens | **Entrée** (+) | **Sortie** (−) |
| Définition | De l'argent **revient** dans la caisse | La caisse **rembourse** un salarié ou un tiers qui a payé une dépense de l'entreprise avec ses propres fonds |
| Exemples | Reliquat d'une avance ; trop-perçu rendu ; somme restituée après une sortie erronée | Achat de fournitures payé par un salarié ; frais de déplacement avancés |
| Pièce | Reçu de caisse généré par le logiciel, signé par la personne qui restitue | Justificatif externe de la dépense (facture, ticket) |
| Lien | Obligatoire avec l'avance d'origine pour un reliquat ; facultatif sinon (motif obligatoire) | Facultatif avec une avance (cas du complément, voir 3.5) |
| Circuit | Réception effective → comptabilisation | Saisie + justificatif → approbation → remise → comptabilisation |
| Contrôle « solde ≥ 0 » | Sans objet (entrée) | Oui |

> 🟡 **Nomenclature proposée** : « Restitution en caisse » et « Remboursement de frais », pour éviter définitivement l'ambiguïté du seul mot « remboursement ». À valider (Q-21).

> ❓ Une restitution **qui n'est pas liée** à une avance (ex. trop-perçu) ne doit-elle être possible qu'en référence à une opération antérieure ? Voir Q-22.

### 3.5 Autorisations de sortie et avances ✅ (D-03)

#### 3.5.1 Les deux catégories

| | **Sortie définitive** | **Avance à régulariser** |
|---|---|---|
| Nature | Dépense close au moment de la remise | Fonds confiés au bénéficiaire, à justifier ultérieurement |
| Justificatif externe | Non requis | Requis **lors de la régularisation** |
| Écriture à la remise | − montant (une seule fois) | − montant avancé (une seule fois) |
| Écritures ultérieures | Aucune | Uniquement des **mouvements d'espèces réels** : reliquat restitué (+) ou complément versé (−) |
| Suivi | Clôturée à la remise | Reste **ouverte** jusqu'à régularisation complète |
| Choix de la catégorie | À la création ; **non modifiable après la remise** (sinon annulation + ressaisie) | Idem |

#### 3.5.2 Cycle de vie d'une avance

```mermaid
stateDiagram-v2
  [*] --> Approuvée
  Approuvée --> Remise : fonds remis (écriture − A)
  Remise --> EnRégularisation : dépôt de justificatifs et/ou reliquat
  EnRégularisation --> EnRégularisation : dépôts partiels successifs
  EnRégularisation --> AValider : régularisation complète déclarée
  AValider --> EnRégularisation : refus (motif)
  AValider --> Régularisée : validation (solde de l'avance = 0)
  Remise --> EnRetard : délai dépassé
  EnRégularisation --> EnRetard : délai dépassé
  EnRetard --> EnRégularisation : dépôt
  EnRetard --> Litige : décision de l'approbateur
  Régularisée --> [*]
```

#### 3.5.3 Mécanique de régularisation — comptabilisation unique

Notations : **A** = montant avancé · **J** = total des justificatifs acceptés · **R** = reliquat restitué en espèces.

| Situation | Écritures au journal | Ce qui n'écrit **pas** au journal |
|---|---|---|
| Remise de l'avance | **− A** (une seule fois) | — |
| J + R = A (cas normal) | **+ R** (restitution de reliquat, liée à l'avance), si R > 0 | Les justificatifs J : rattachés à l'avance et **imputés par nature de dépense**, sans mouvement d'espèces |
| J > A (le bénéficiaire a dépensé plus) | **− (J − A)** : remboursement de frais lié à l'avance, **soumis à approbation** | Les justificatifs à hauteur de A |
| J + R < A (manquant) | Aucune écriture automatique | Le montant non justifié reste une **avance ouverte** au nom du bénéficiaire, jusqu'à décision (Q-23) |

**Garanties** :

- L'avance n'est comptabilisée **qu'une fois**, à la remise.
- Les justificatifs d'une avance **ne créent jamais** d'écriture de caisse : l'argent est déjà sorti.
- Le reliquat et le complément sont des **opérations distinctes**, liées à l'avance, qui retracent chacune un **mouvement réel** d'espèces.
- **Solde de l'avance** = A − J − R + complément versé. L'avance est régularisée lorsque ce solde vaut 0.

#### 3.5.4 Effet sur les états financiers

Le logiciel distingue deux lectures, à ne pas confondre :

| Lecture | Contenu | Usage |
|---|---|---|
| **Flux de caisse** (journal) | Remise de l'avance (−A), reliquat (+R), complément (−) | Solde, rapprochement, clôture |
| **Dépenses par nature** | Dépenses justifiées + sorties définitives + remboursements de frais + **justificatifs des avances régularisées** (J) | Analyse des charges, export comptable |
| **Avances en cours** | Solde des avances non régularisées | Suivi des fonds sortis non encore justifiés |

> Une avance non régularisée n'est **pas** une dépense : elle apparaît dans « avances en cours », pas dans « dépenses par nature ».

### 3.6 Solde théorique, solde physique et écarts ✅ (D-05)

#### 3.6.1 Définitions

| Notion | Définition | Peut-il être modifié directement ? |
|---|---|---|
| **Solde théorique** | Somme des écritures du journal | Non — uniquement par de nouvelles écritures |
| **Solde physique** | Résultat d'un comptage par billetage, daté, attribué | Non — c'est un constat |
| **Écart** | Solde physique − solde théorique, à l'instant du comptage | Objet à part entière, avec son propre cycle |

#### 3.6.2 Cycle de vie d'un écart

```mermaid
stateDiagram-v2
  [*] --> Constaté : comptage ≠ théorique
  Constaté --> EnAnalyse : explication en cours
  EnAnalyse --> Résolu_sans_écriture : cause = opération oubliée ou erreur de saisie<br/>(saisie ou annulation de l'opération concernée, puis recomptage)
  EnAnalyse --> Soumis : explication rédigée
  Soumis --> EnAnalyse : refus (motif)
  Soumis --> Validé : validation par l'approbateur
  Validé --> Régularisé : écriture d'écart (manquant − / excédent +)
  Résolu_sans_écriture --> [*]
  Régularisé --> [*]
```

**Règles clés** :

1. Un écart est **toujours enregistré**, même s'il est résolu ensuite.
2. **Aucune écriture** n'est passée tant que l'écart n'est pas **validé** ✅.
3. Si l'explication révèle une **opération oubliée ou erronée**, on traite cette opération par la voie normale (saisie, annulation) — on ne masque pas l'erreur par une écriture d'écart. L'écart résiduel éventuel suit son propre cycle.
4. L'écriture de régularisation aligne le solde théorique sur le solde physique, **jamais l'inverse**.
5. Le solde physique étant par nature ≥ 0, la régularisation d'un manquant ne peut pas rendre le solde négatif.

#### 3.6.3 Clôture

1. Le caissier lance la clôture d'une période (fréquence : Q-07).
2. Le système fige le solde théorique à l'instant T.
3. Le caissier saisit le comptage par billetage → solde physique.
4. Si écart ≠ 0 → cycle de l'écart (3.6.2).
5. ⚠️ **Décision signalée** : la clôture **ne peut pas être finalisée** tant qu'un écart de la période n'est pas *Résolu* ou *Régularisé* ; l'écriture d'écart est donc datée dans la période clôturée (Q-24).
6. Le procès-verbal de clôture mentionne : solde d'ouverture, total des entrées et sorties, solde théorique, solde physique, écart et son traitement, **avances en cours**, **engagements** (approuvés non remis).
7. La période est verrouillée ; le solde de clôture devient le solde d'ouverture suivant.
8. Les **avances ouvertes ne bloquent pas** la clôture : elles s'étendent sur plusieurs périodes et figurent au PV.

### 3.7 Historique et traçabilité ✅ (D-06)

Chaque objet métier (opération, avance, écart, clôture) dispose d'une **ligne de vie** chronologique, consultable et exportable :

| Événement tracé | Données conservées |
|---|---|
| Création, modification de brouillon | Valeurs avant/après, auteur, date/heure |
| Soumission, renvoi, approbation, rejet, retrait, expiration | Décideur, niveau d'approbation, commentaire/motif |
| Comptabilisation | N° d'écriture, montant, solde avant/après, caissier, bénéficiaire/signataire |
| Annulation | Demandeur, valideur, motif, n° de l'écriture inverse |
| Régularisation d'avance | Chaque dépôt (justificatifs, reliquat), validation ou refus, solde de l'avance après dépôt |
| Écart | Comptage, explication, décision, écriture de régularisation éventuelle |
| Impression / réimpression / export | Utilisateur, date, original ou duplicata |
| Rattachement de justificatif | Fichier, empreinte, utilisateur |

Les événements sont eux-mêmes en **ajout seul** : l'historique ne peut pas être modifié.

---

## 4. Architecture technique

### 4.1 Principes directeurs

| Principe | Justification |
|---|---|
| **Application web** | Pas d'installation, mise à jour centralisée, accès multi-postes. |
| **Monolithe modulaire** | Une seule caisse, volume modéré ; modules strictement séparés pour permettre une extraction future. |
| **Base relationnelle transactionnelle** | ACID, contraintes d'unicité et verrous indispensables à l'exactitude financière. |
| **Journal et historique en ajout seul, garantis par la base** | L'interdiction ne doit pas dépendre uniquement du code applicatif. |
| **Montants en décimal exact** | Jamais de nombres à virgule flottante. |
| **Sécurité par défaut** | Authentification forte, droits minimaux, chiffrement, traçabilité. |
| **Prêt pour le multi-caisse, sans l'exposer** | Identifiant de caisse sur chaque donnée (Q-09). |

### 4.2 Architecture logique

```mermaid
flowchart LR
  U[Navigateur] -->|HTTPS| RP[Reverse proxy TLS]
  RP --> FE[Front-end SPA]
  RP --> API[API back-end<br/>monolithe modulaire]
  API --> DB[(PostgreSQL)]
  API --> OBJ[(Stockage de fichiers<br/>justificatifs · PDF)]
  API --> PDF[Moteur PDF]
  API --> JOBS[Tâches planifiées<br/>intégrité · relances · exports]
  API --> IDP[Identité<br/>local ou SSO]
  BK[Sauvegardes chiffrées hors site] --- DB & OBJ
```

### 4.3 Pile technologique recommandée 🟡

> ⚠️ Recommandations dépendant de vos compétences internes et de votre hébergement (Q-12, Q-13). Inchangées en v0.2.

| Couche | Recommandation | Alternative | Raison |
|---|---|---|---|
| Front-end | React + TypeScript | Vue 3 + TypeScript | Écosystème mature, typage fort, formulaires et tableaux riches |
| Back-end | TypeScript — NestJS | Python — Django ; C# — ASP.NET Core | Modulaire, validation, un seul langage front/back |
| Base de données | PostgreSQL 16+ | — | `NUMERIC` exact, contraintes, transactions sérialisables, déclencheurs |
| Stockage fichiers | Stockage objet compatible S3 (MinIO en local) | Système de fichiers chiffré | Justificatifs hors base, empreinte SHA-256 en base |
| PDF | Rendu HTML → PDF côté serveur | Bibliothèque PDF native | Mise en page fidèle des pièces |
| Excel | Génération `.xlsx` côté serveur | — | Formats et totaux préservés |
| Authentification | Comptes locaux + MFA (Argon2) ; SSO OpenID Connect en option | — | Exigence d'entreprise |
| Autorisation | RBAC + règles métier (plafonds, séparation des tâches) | — | Les droits dépendent aussi du montant et de l'auteur |
| Tâches de fond | File de tâches adossée à PostgreSQL | Redis | Pas de composant supplémentaire |
| Déploiement | Docker (Compose) | Kubernetes | Installation reproductible sur site ou cloud |

### 4.4 Mécanismes garantissant l'intégrité financière 🟡

| Exigence | Mécanisme |
|---|---|
| Journal et historique inaltérables | Déclencheurs refusant modification et suppression ; compte applicatif sans ces droits |
| Comptabilisation unique | Contrainte d'unicité « (opération, type d'écriture) » en base ; clés d'idempotence sur l'action « Fonds remis / reçus » |
| **Solde jamais négatif (D-04)** | Contrôle dans **la même transaction** que l'écriture, avec verrou exclusif sur la caisse : deux remises simultanées ne peuvent pas passer toutes deux. Appliqué à **toute écriture sortante** : dépense, sortie définitive, avance, remboursement de frais, complément d'avance, **annulation d'une entrée**. |
| Liens avance ↔ reliquat/complément | Clé de référence obligatoire ; le reliquat ne peut excéder le solde de l'avance |
| Détection de falsification | Chaînage par empreinte des écritures ; contrôle quotidien |
| Numérotation sans trou | Compteur transactionnel par type de pièce et exercice (Q-10) |
| Horodatage fiable | Horloge serveur (UTC en base) |
| Intégrité des justificatifs | Empreinte SHA-256 ; immuable après comptabilisation ou régularisation ; détection de réutilisation |

### 4.5 Sécurité et conformité 🟡

HTTPS, protections web usuelles, limitation des tentatives de connexion, sessions expirantes, sauvegardes chiffrées et **tests de restauration**, conservation conforme au droit applicable (Q-14), protection des données personnelles des bénéficiaires.

### 4.6 Évolutivité anticipée (hors périmètre initial)

Multi-caisse, multi-site, multi-devise, saisie mobile des justificatifs par photo, signature électronique, export comptable automatisé.

---

## 5. Risques fonctionnels et financiers

| # | Risque | Gravité | Mesures |
|---|---|---|---|
| R-01 | **Double comptabilisation** (autorisation + dépense ; avance + justificatifs) | Critique | L'autorisation **est** l'opération ; les justificatifs d'avance n'écrivent jamais au journal ; unicité en base |
| R-02 | **Fraude interne** : création et validation par la même personne | Critique | Séparation des tâches, plafonds, signature du bénéficiaire |
| R-03 | **Modification a posteriori** | Critique | Ajout seul garanti par la base, chaînage, contre-passation |
| R-04 | **Écart absorbé** sans explication | Élevée | Écart enregistré, expliqué, validé avant toute écriture ; rapport des écarts |
| R-05 | **Solde négatif** | Élevée | Contrôle bloquant transactionnel, y compris sur les annulations d'entrées |
| R-06 | **Remises simultanées** dépassant le solde | Élevée | Verrou exclusif sur la caisse |
| R-07 | **Justificatif réutilisé** (y compris entre deux avances) | Élevée | Empreinte, alerte de doublon, contrôle à la validation |
| R-08 | **Autorisation falsifiée** ou réutilisée | Moyenne | Numéro unique, QR code, mention DUPLICATA |
| R-09 | **Antidatage** | Moyenne | Date de saisie distincte, interdiction dans une période clôturée |
| R-10 | **Solde d'ouverture erroné** à la reprise | Élevée | Écriture d'ouverture unique après comptage, validée |
| R-11 | **Annulations abusives** | Moyenne | Motif, validation par un tiers, rapport dédié |
| R-12 | **Avances jamais régularisées** ou cumulées par un même bénéficiaire | Élevée | Délai, relances, ancienneté, blocage éventuel de nouvelles avances (Q-25), plafond d'encours (Q-25) |
| R-13 | **Confusion entre avance et dépense** dans les états | Moyenne | Distinction flux de caisse / dépenses par nature / avances en cours |
| R-14 | **Écriture d'écart utilisée pour masquer une opération oubliée** | Moyenne | Analyse obligatoire, traitement de l'opération réelle en priorité, validation par un tiers |
| R-15 | **Perte de données** | Critique | Sauvegardes chiffrées hors site, tests de restauration |
| R-16 | **Accès non autorisé** / compte partagé | Élevée | Comptes nominatifs, MFA, journal des connexions |
| R-17 | **Non-adoption** (retour à Excel) | Élevée | Ergonomie, formation, double run limité |
| R-18 | **Dépendance à une seule personne** | Moyenne | Suppléant, passation de caisse (Q-15) |
| R-19 | **Non-conformité légale** | Moyenne | Conservation paramétrable, avis de l'expert-comptable (Q-14) |

---

## 6. Règles de gestion indispensables

### 6.1 Solde et journal

| Code | Règle | Statut |
|---|---|---|
| RG-01 | Le solde théorique est **exclusivement calculé** à partir des écritures du journal. | ✅ |
| RG-02 | Une écriture n'est créée qu'au moment de la **remise ou de la réception effective** d'espèces (ou de la validation d'une annulation ou d'un écart). | ✅ D-01 |
| RG-03 | Toute opération comptabilisée génère **une et une seule** écriture de comptabilisation. | ✅ |
| RG-04 | Une écriture n'est **jamais** modifiée ni supprimée. | ✅ |
| RG-05 | Chaque écriture porte : n° séquentiel, date d'opération, date/heure de saisie, type, montant, sens, solde avant/après, opération d'origine, utilisateur. | 🟡 |
| RG-06 | **Aucune écriture ne peut rendre le solde théorique négatif.** Toute remise ou annulation qui le rendrait négatif est refusée. Ce contrôle est actif par défaut. | ✅ D-04 |
| RG-07 | Le montant est strictement positif ; le sens est déterminé par le type d'opération. | 🟡 |
| RG-08 | Une opération approuvée non exécutée apparaît en **engagement** ; elle ne modifie pas le solde. | ✅ D-01 |
| RG-09 | À l'approbation, le système **avertit** si le solde courant est inférieur au montant (ou au total des engagements) ; le blocage effectif a lieu à la remise. | 🟡 |

### 6.2 Opérations

| Code | Règle | Statut |
|---|---|---|
| RG-10 | Un brouillon est modifiable et peut être abandonné ; toutes ses modifications sont historisées. | ✅ D-06 |
| RG-11 | À partir de la soumission, une opération n'est plus supprimable. | ✅ |
| RG-12 | Une dépense justifiée ne peut être comptabilisée sans justificatif. | ✅ |
| RG-13 | Une autorisation de sortie est générée par le logiciel, numérotée, imprimable, et porte une **catégorie** : définitive ou avance. | ✅ D-03 |
| RG-14 | Une autorisation est comptabilisée **une seule fois**, à la remise, quelle que soit sa catégorie. | ✅ D-03 |
| RG-15 | La catégorie d'une autorisation n'est plus modifiable après la remise. | 🟡 |
| RG-16 | Une **restitution en caisse** est une entrée ; un **remboursement de frais** est une sortie soumise à approbation et à justificatif. | ✅ D-02 |
| RG-17 | Le montant comptabilisé est égal au montant approuvé. | ⚠️ (Q-19) |
| RG-18 | Toute réimpression porte la mention « DUPLICATA ». | 🟡 |
| RG-19 | Chaque opération porte : date, montant, motif, catégorie de dépense, bénéficiaire ou provenance. | 🟡 |
| RG-20 | La date d'opération ne peut être ni future, ni antérieure à la dernière clôture. | 🟡 |
| RG-21 | Alerte en cas de doublon probable. | 🟡 |

### 6.3 Validation

| Code | Règle | Statut |
|---|---|---|
| RG-25 | L'auteur ne peut pas approuver sa propre opération. | 🟡 (Q-04) |
| RG-26 | Plafonds d'approbation à plusieurs niveaux. | 🟡 (Q-05) |
| RG-27 | Tout rejet, retrait d'approbation ou refus de régularisation exige un motif. | 🟡 |
| RG-28 | Une remise exige la signature du bénéficiaire (papier ou confirmation dans le logiciel). | 🟡 |
| RG-29 | Une opération approuvée non exécutée expire après N jours. | 🟡 |

### 6.4 Annulations et corrections

| Code | Règle | Statut |
|---|---|---|
| RG-30 | Annulation = écriture inverse de même montant, liée à l'origine. | ✅ |
| RG-31 | Motif obligatoire et utilisateur responsable enregistré. | ✅ |
| RG-32 | Validation par un utilisateur différent du demandeur. | 🟡 |
| RG-33 | Une opération n'est annulable qu'une fois ; une annulation n'est pas annulable. | 🟡 |
| RG-34 | Correction = annulation + nouvelle opération, liées. | 🟡 |
| RG-35 | L'annulation d'une opération d'une période clôturée est datée dans la période ouverte. | 🟡 |
| RG-36 | L'annulation d'une **entrée** est soumise à RG-06 (solde non négatif). | ✅ D-04 |
| RG-37 | Une **avance** ne peut être annulée que si aucune régularisation (justificatif, reliquat, complément) n'y est rattachée ; sinon, il faut d'abord annuler ces éléments. | 🟡 |

### 6.5 Écarts et clôture

| Code | Règle | Statut |
|---|---|---|
| RG-40 | Le solde physique est issu d'un comptage par billetage, daté et attribué. | ✅ D-05 |
| RG-41 | Tout écart non nul est **enregistré**, même s'il est résolu ensuite. | ✅ D-05 |
| RG-42 | Tout écart exige une **explication** écrite. | ✅ D-05 |
| RG-43 | **Aucune écriture de régularisation** avant validation de l'écart par un utilisateur différent de celui qui l'a constaté. | ✅ D-05 |
| RG-44 | Si la cause est une opération oubliée ou erronée, elle est traitée par la voie normale (saisie / annulation), puis l'écart est recalculé. | 🟡 |
| RG-45 | La régularisation aligne le théorique sur le physique (manquant −, excédent +). | ✅ D-05 |
| RG-46 | Une clôture n'est finalisée que lorsque tous les écarts de la période sont résolus ou régularisés. | ⚠️ (Q-24) |
| RG-47 | Une période clôturée est verrouillée ; son solde devient le solde d'ouverture suivant. | 🟡 |
| RG-48 | Les avances ouvertes et les engagements figurent au PV de clôture sans la bloquer. | 🟡 |
| RG-49 | La reprise depuis Excel se fait par une écriture d'ouverture unique, validée après comptage. | 🟡 |

### 6.6 Traçabilité et sécurité

| Code | Règle | Statut |
|---|---|---|
| RG-50 | Toute opération conserve l'historique de ses états, décisions et modifications. | ✅ D-06 |
| RG-51 | Toute validation (approbation, rejet, retrait, validation d'annulation, de régularisation, d'écart) est historisée avec décideur, date et commentaire. | ✅ D-06 |
| RG-52 | Toute comptabilisation est historisée avec le n° d'écriture et le solde avant/après. | ✅ D-06 |
| RG-53 | Toute annulation et toute régularisation (avance, écart) est historisée et reliée à son origine. | ✅ D-06 |
| RG-54 | L'historique est en ajout seul. | ✅ D-06 |
| RG-55 | Comptes nominatifs ; utilisateurs désactivés jamais supprimés. | 🟡 |
| RG-56 | Pièces numérotées séquentiellement sans trou, par type et exercice. | 🟡 (Q-10) |
| RG-57 | Un justificatif ne peut plus être retiré après comptabilisation ou validation de régularisation ; seul un ajout est permis. | 🟡 |

### 6.7 Avances et régularisations (nouveau)

| Code | Règle | Statut |
|---|---|---|
| RG-60 | Une avance est comptabilisée une seule fois, à la remise, pour son montant total. | ✅ D-03 |
| RG-61 | Les justificatifs d'une avance sont rattachés à celle-ci et **ne génèrent aucune écriture de caisse**. | ✅ D-03 |
| RG-62 | Le reliquat restitué est une **restitution en caisse** (+) liée à l'avance ; il ne peut excéder le solde de l'avance. | ✅ D-02/D-03 |
| RG-63 | Si les justificatifs dépassent l'avance, la différence ne peut être versée que par un **remboursement de frais** lié, soumis à approbation. | 🟡 (Q-26) |
| RG-64 | Solde de l'avance = montant avancé − justificatifs acceptés − reliquats restitués + compléments versés. | ✅ |
| RG-65 | Une avance est régularisée lorsque son solde vaut 0 et que la régularisation est validée par un approbateur. | 🟡 |
| RG-66 | Une avance doit être régularisée dans un délai paramétrable ; au-delà elle passe *En retard* et des relances sont émises. | 🟡 (Q-25) |
| RG-67 | La régularisation peut se faire en plusieurs dépôts. | 🟡 (Q-27) |
| RG-68 | Un manquant non justifié et non restitué reste une avance ouverte jusqu'à décision de l'approbateur. | ✅ / ❓ traitement (Q-23) |
| RG-69 | Les justificatifs d'avance régularisée sont imputés par catégorie de dépense pour les états « dépenses par nature ». | 🟡 |

---

## 7. Modules et sous-modules

| Code | Module | Sous-modules | Statut | v0.2 |
|---|---|---|---|---|
| **M01** | Sécurité & utilisateurs | Authentification (MFA, SSO optionnel) · Utilisateurs · Rôles et permissions · Séparation des tâches · Sessions | ✅ | — |
| **M02** | Paramétrage & référentiels | Entreprise · Caisse (devise, ouverture) · Catégories de dépenses · Tiers · Plafonds · **Délais (expiration, régularisation)** · **Contrôle du solde négatif** · Numérotation · Périodes · Modèles d'impression | 🟡 | Modifié |
| **M03** | Approvisionnements | Saisie · Réception effective · Pièce de provenance | ✅ | — |
| **M04** | Dépenses justifiées | Saisie · Pièces jointes · Imputation · Doublons | ✅ | — |
| **M05** | Autorisations de sortie | Demande avec **catégorie (définitive / avance)** · Approbation · Impression PDF (n°, QR code, signatures) · Remise et signature · Expiration · Vérification | ✅ | Modifié |
| **M06** | **Restitutions & remboursements de frais** | **M06a Restitutions en caisse** (entrée, reçu PDF, lien facultatif/obligatoire) · **M06b Remboursements de frais** (sortie, justificatif, approbation) | ✅ | Modifié |
| **M07** | Circuit de validation (transverse) | Moteur d'états · Plafonds · Files « à approuver » · Délégation · Circuits : opérations, annulations, **régularisations d'avances**, **écarts** | ✅ | Modifié |
| **M08** | Journal & solde (noyau) | Moteur de comptabilisation · **Catalogue des types d'écritures** · Journal · Solde théorique · **Contrôle solde ≥ 0** · Chaînage · Contrôle d'intégrité | ✅ | Modifié |
| **M09** | Annulations & corrections | Demande · Validation · Contre-passation · Correction · **Annulation en cascade contrôlée (avances)** · Rapport | ✅ | Modifié |
| **M10** | Clôture & rapprochement | Comptage par billetage · Solde physique · **Écarts de caisse (cycle complet)** · Clôture et verrouillage · PV PDF · Passation | ✅ | Modifié |
| **M11** | Gestion documentaire (transverse) | Import et stockage · Empreinte · Visionneuse · Génération PDF · Duplicatas | 🟡 | — |
| **M12** | Rapports & exports | Journal · Brouillard · **Flux de caisse** · **Dépenses par nature** · **Avances en cours et ancienneté** · **Régularisations** · Autorisations en cours · **Écarts** · Annulations · **Restitutions / remboursements de frais** · PDF/Excel · Export comptable | ✅ | Modifié |
| **M13** | Tableau de bord | **Solde théorique** · Entrées/sorties · **Engagements** · **Solde disponible après engagements** · **Avances en cours / en retard** · **Écarts en attente** · Actions en attente · Alertes | ✅ | Modifié |
| **M14** | Historique & piste d'audit (transverse) | **Ligne de vie par objet** · Journal des actions · Connexions · Export | ✅ | Modifié |
| **M15** | Notifications | Alertes · Courriels (approbations, **relances d'avances**, écarts, clôture) | 🟡 | Modifié |
| **M16** | Administration technique | Sauvegardes · Supervision · Reprise Excel | 🟡 | — |
| **M17** | **Avances & régularisations** | Registre des avances ouvertes · Dépôt de justificatifs · Reliquat (via M06a) · Complément (via M06b) · Calcul du solde de l'avance · Validation de la régularisation · Retards et relances · Litiges | ✅ | **Nouveau** |

### 7.1 Catalogue des types d'écritures (M08)

| Code | Type d'écriture | Sens | Origine | Déclencheur |
|---|---|---|---|---|
| OUV | Ouverture (reprise) | + | M16 | Validation de la reprise |
| APP | Approvisionnement | + | M03 | Réception effective |
| DEP | Dépense justifiée | − | M04 | Remise effective |
| SOD | Sortie définitive | − | M05 | Remise effective |
| AVA | Avance | − | M05 / M17 | Remise effective |
| RES | Restitution en caisse (dont reliquat d'avance) | + | M06a | Réception effective |
| RBF | Remboursement de frais (dont complément d'avance) | − | M06b | Remise effective |
| ECM | Écart — manquant | − | M10 | Validation de l'écart |
| ECE | Écart — excédent | + | M10 | Validation de l'écart |
| ANN | Contre-passation | Inverse de l'origine | M09 | Validation de l'annulation |

**N'écrivent jamais au journal** : approbation, rejet, expiration, impression, rattachement de justificatif, régularisation documentaire d'avance, constat ou analyse d'écart, comptage.

---

## 8. Dépendances entre modules

### 8.1 Graphe

```mermaid
flowchart BT
  M01[M01 Sécurité]
  M14[M14 Historique & audit]
  M02[M02 Paramétrage]
  M11[M11 Documents]
  M08[M08 Journal & solde]
  M07[M07 Validation]
  M03[M03 Approvisionnements]
  M04[M04 Dépenses]
  M05[M05 Autorisations]
  M06[M06 Restitutions & remb. de frais]
  M17[M17 Avances & régularisations]
  M09[M09 Annulations]
  M10[M10 Clôture & écarts]
  M12[M12 Rapports]
  M13[M13 Tableau de bord]
  M15[M15 Notifications]

  M14 --> M01
  M02 --> M01
  M08 --> M02
  M07 --> M02
  M11 --> M01
  M03 --> M07 & M08
  M04 --> M07 & M08 & M11
  M05 --> M07 & M08 & M11
  M06 --> M07 & M08 & M11
  M17 --> M05 & M06 & M07 & M11
  M09 --> M07 & M08
  M10 --> M07 & M08 & M11
  M12 --> M08 & M10 & M17
  M13 --> M08 & M07 & M17 & M10
  M15 --> M07 & M10 & M17
```

*(La flèche signifie « dépend de ».)*

### 8.2 Lecture

| Niveau | Modules | Commentaire |
|---|---|---|
| Fondations | M01, M14, M02 | Identité, traçabilité, paramétrage |
| Noyau | M08, M07, M11 | Seul M08 écrit au journal ; M07 et M11 sont des services partagés |
| Opérations | M03, M04, M05, M06, M09 | Chacun demande sa comptabilisation à M08 |
| Suivi | **M17** | Orchestre M05 (avance), M06a (reliquat) et M06b (complément) sans écrire lui-même au journal |
| Contrôle | M10 | Comptage, écarts, verrouillage des périodes |
| Restitution | M12, M13, M15 | Lecture seule |

### 8.3 Règles d'architecture structurantes

1. **Seul M08** écrit dans le journal et calcule le solde ; il applique en une seule transaction : unicité, solde ≥ 0, période ouverte.
2. **M17 n'écrit jamais au journal** : il crée des restitutions (M06a) ou des remboursements de frais (M06b) liés à l'avance, qui suivent leur propre circuit.
3. **M10 n'écrit au journal qu'après validation** d'un écart, via M08.
4. **M14 reçoit tous les événements** de tous les modules.

### 8.4 Ordre de réalisation suggéré 🟡

| Lot | Contenu | Résultat |
|---|---|---|
| Lot 0 | M01, M14, M02 (minimal), M16 (sauvegardes) | Socle sécurisé |
| Lot 1 | M08, M03, M04, M11 | Approvisionner, dépenser, solde fiable et jamais négatif |
| Lot 2 | M07, M05 (sorties définitives) | Approbation distincte de la remise ; autorisations imprimables |
| Lot 3 | M05 (avances), **M17**, M06a, M06b, M09 | Avances et régularisations, restitutions, remboursements de frais, annulations |
| Lot 4 | M10 (comptage, **écarts**, clôture) | Rapprochement et verrouillage |
| Lot 5 | M12, M13, M15 | Rapports, tableau de bord, notifications |
| Lot 6 | Reprise Excel, recette, formation, mise en production | Bascule |

---

## 9. Synthèse : confirmé / à valider

### 9.1 Confirmé ✅

Toutes les fonctionnalités du cahier des charges initial, plus :

- Journal inaltérable, comptabilisation unique, annulation par écriture inverse.
- Approbation ≠ comptabilisation ; seule la remise/réception effective impacte le solde (D-01).
- Restitution en caisse (entrée) ≠ remboursement de frais (sortie) (D-02).
- Autorisations de sortie : définitive ou avance à régulariser, comptabilisées une seule fois (D-03).
- Solde négatif interdit par défaut (D-04).
- Solde théorique ≠ solde physique ; écart enregistré, expliqué, validé avant régularisation (D-05).
- Historique complet des opérations, validations, comptabilisations, annulations et régularisations (D-06).

### 9.2 Décisions signalées ⚠️ (à confirmer)

| # | Décision | Réf. |
|---|---|---|
| S-01 | Un auteur ne peut pas approuver sa propre opération ; un constatant ne peut pas valider son propre écart | 2.3 |
| S-02 | L'autorisation de sortie **est** l'opération de sortie | 3.3 |
| S-03 | Correction = annulation + ressaisie | RG-34 |
| S-04 | Montant remis = montant approuvé | RG-17 |
| S-05 | Les justificatifs d'avance n'écrivent jamais au journal ; seuls reliquat et complément le font | 3.5.3 |
| S-06 | La catégorie d'une autorisation est figée à la remise | RG-15 |
| S-07 | Clôture non finalisable tant qu'un écart de la période n'est pas traité | RG-46 |
| S-08 | Les avances ouvertes ne bloquent pas la clôture | RG-48 |
| S-09 | Application web, monolithe modulaire, pile React / NestJS / PostgreSQL | 4 |

### 9.3 Propositions à valider 🟡

Plafonds multi-niveaux · avertissement de solde insuffisant à l'approbation · expiration des approbations · QR code de vérification · chaînage d'empreintes · numérotation sans trou · notifications par courriel · conception prête pour le multi-caisse · nomenclature « Restitution en caisse » / « Remboursement de frais ».

---

## 10. Questions ouvertes

### 10.1 Questions résolues en v0.2

| # | Question | Résolution |
|---|---|---|
| Q-01 | Sens de « validée » | ✅ D-01 |
| Q-02 | Définition du remboursement | ✅ D-02 |
| Q-03 | Autorisation : dépense ou avance | ✅ D-03 |
| Q-06 | Solde négatif | ✅ D-04 (principe) — reste Q-28 |
| Q-08 | Traitement des écarts | ✅ D-05 (principe) — restent Q-24, Q-29, Q-30 |

### 10.2 Nouvelles questions issues des orientations v0.2

| # | Question | Enjeu | Options |
|---|---|---|---|
| **Q-23** | **Avance — manquant** : que faire si justificatifs + reliquat < avance et que le bénéficiaire ne rend rien ? | Fonds sortis sans justification ; responsabilité du bénéficiaire | (a) Reste en litige jusqu'à recouvrement · (b) Conversion en sortie définitive sur décision d'un approbateur de niveau supérieur · (c) Retenue sur salaire gérée **hors caisse**, avec mention dans le logiciel · (d) combinaison |
| **Q-24** | **Écart et clôture** : la clôture doit-elle attendre le traitement de l'écart (proposé), ou être possible « avec réserve », l'écart étant régularisé dans la période suivante ? | Délai de clôture vs. exactitude de la période | (a) **Proposé** : attente · (b) Clôture avec réserve |
| **Q-25** | **Avances — délais et limites** : délai de régularisation ? Blocage de toute nouvelle avance si le bénéficiaire a une avance en retard ? Plafond d'encours par bénéficiaire ? | Risque d'avances cumulées | Délai en jours · blocage oui/non · plafond |
| **Q-26** | **Avance — dépassement** : si les justificatifs dépassent l'avance, la caisse rembourse-t-elle la différence (proposé, via remboursement de frais approuvé) ? | Sortie supplémentaire | Oui avec approbation · Non (traitement hors caisse) |
| **Q-27** | **Régularisation partielle** : plusieurs dépôts successifs autorisés (proposé) ou régularisation en une seule fois ? | Ergonomie, missions longues | Plusieurs dépôts · Un seul |
| **Q-28** | **Solde négatif « par défaut »** : faut-il prévoir une **dérogation** exceptionnelle (qui, plafond, traçage) ou une **interdiction absolue** ? | « Par défaut » suggère un paramètre ; une caisse physique ne peut pas réellement être négative | (a) **Recommandé** : interdiction absolue · (b) Dérogation par la direction, tracée |
| **Q-29** | **Écarts — seuil de tolérance** : un écart inférieur à un montant donné suit-il un circuit simplifié ? | Charge de validation pour les écarts de quelques unités | Seuil + circuit simplifié · Pas de seuil |
| **Q-30** | **Manquant de caisse — responsabilité** : le caissier est-il redevable d'un manquant (retenue, régularisation par restitution) ? | Règles RH et responsabilité financière | Écriture de charge · Restitution exigée du caissier · Décision au cas par cas |
| **Q-31** | **Remboursement de frais** : justificatif externe toujours obligatoire ? Délai maximal entre la dépense et la demande ? | Contrôle des demandes tardives | Obligatoire + délai · Dérogation via autorisation |
| **Q-32** | **Avances sur salaire / prêts aux salariés** : sont-ils versés par la caisse ? Si oui, ce serait une 3ᵉ catégorie de sortie (récupérable sur paie, hors justificatifs). | Périmètre des autorisations | Hors périmètre · 3ᵉ catégorie |
| **Q-19** | Montant remis différent du montant approuvé (ex. avance remise partiellement) : interdit (proposé) ou autorisé à la baisse ? | Souplesse vs. contrôle | Interdit · Autorisé à la baisse avec motif |
| **Q-20** | Approvisionnement : approbation préalable ou simple double confirmation de réception ? | Lourdeur du circuit | Double confirmation (proposé) |
| **Q-21** | Validez-vous la nomenclature « Restitution en caisse » / « Remboursement de frais » ? | Clarté des écrans et des états | Oui · Autre libellé |
| **Q-22** | Une restitution non liée à une avance doit-elle obligatoirement référencer une opération antérieure ? | Entrées « orphelines » | Référence obligatoire · Motif libre |

### 10.3 Questions toujours ouvertes de la v0.1

| # | Question |
|---|---|
| Q-04 | Séparation des tâches applicable chez vous ? Le gérant peut-il saisir et approuver ? |
| Q-05 | Niveaux et plafonds d'approbation ; les bénéficiaires ont-ils un compte ? |
| Q-07 | Fréquence de clôture |
| Q-09 | Une seule caisse définitivement, ou évolution multi-caisse possible ? |
| Q-10 | Format de numérotation ; attribution à la soumission ou à la comptabilisation |
| Q-11 | Lien avec la comptabilité générale |
| Q-12 | Hébergement : sur site ou cloud |
| Q-13 | Devise et décimales |
| Q-14 | Cadre légal et comptable ; durée de conservation |
| Q-15 | Passation de caisse |
| Q-16 | Volumes et nombre d'utilisateurs |
| Q-17 | Langues ; mentions obligatoires sur les pièces |
| Q-18 | Numérisation obligatoire des justificatifs |

> **Priorité pour l'étape suivante** : Q-23, Q-24, Q-25, Q-28, Q-05, Q-07.

---

## 11. Prochaine étape proposée

Après validation de la v0.2 et réponse aux questions prioritaires, l'étape 2 pourra porter sur :

1. Le **modèle de données conceptuel** (entités, relations, états) — sans création de base.
2. Les **cas d'utilisation détaillés** et diagrammes de séquence des flux critiques : remise d'une avance, régularisation, constat et validation d'un écart, annulation.
3. La **matrice complète des permissions** par rôle.
4. Les **spécifications des documents imprimés** (autorisation de sortie, reçu de restitution, PV d'écart, PV de clôture).
5. Le **catalogue des rapports**.

> **Aucun développement ni aucune création de base de données ne seront engagés avant votre validation.**
