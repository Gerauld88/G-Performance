# Gestion de Caisse Interne — Document d'architecture initial

| Élément | Valeur |
|---|---|
| Version | **0.4** — Décisions finales de l'étape 1 (retour de validation n° 3) |
| Date | 28/11/2026 |
| Statut | Architecture v0.3 **validée** · Questions bloquantes **résolues ou tranchées** (§ 0.4) · Étape 2 engagée (documents 02 à 05) |
| Périmètre | Analyse, architecture fonctionnelle et technique, risques, règles de gestion, modules, cohérence |
| Hors périmètre de cette étape | Développement, code, création de la base de données, maquettes d'interfaces |

### Légende

| Marqueur | Signification |
|---|---|
| ✅ **Confirmé** | Exprimé dans le cahier des charges ou validé lors d'un retour |
| 🟡 **Proposé** | Recommandation de l'architecte, **à valider** |
| ❓ **À clarifier** | Décision métier qui vous appartient |
| ⚠️ **Décision signalée** | Hypothèse prise pour garantir la cohérence, réversible, **à confirmer** |
| 🔷 **Tranché** | Question que vous avez laissée à l'appréciation de l'architecte (v0.4) ; décision réversible |

---

## Sommaire

0. [Historique et décisions intégrées](#0-historique-et-décisions-intégrées)
1. [Analyse et finalité du projet](#1-analyse-et-finalité-du-projet)
2. [Acteurs et responsabilités](#2-acteurs-et-responsabilités)
3. [Architecture fonctionnelle](#3-architecture-fonctionnelle)
4. [Architecture technique](#4-architecture-technique)
5. [Risques fonctionnels et financiers](#5-risques-fonctionnels-et-financiers)
6. [Règles de gestion](#6-règles-de-gestion)
7. [Modules et sous-modules](#7-modules-et-sous-modules)
8. [Dépendances entre modules](#8-dépendances-entre-modules)
9. [Vérification de cohérence M05 · M06 · M08 · M10 · M17](#9-vérification-de-cohérence-m05--m06--m08--m10--m17)
10. [Tableau récapitulatif des décisions](#10-tableau-récapitulatif-des-décisions)
11. [Questions encore ouvertes](#11-questions-encore-ouvertes)
12. [Prochaine étape proposée](#12-prochaine-étape-proposée)

---

## 0. Historique et décisions intégrées

### 0.1 Historique des versions

| Version | Objet |
|---|---|
| 0.1 | Proposition initiale |
| 0.2 | Validation de la structure ; orientations D-01 à D-06 (approbation ≠ comptabilisation, deux types de remboursement, deux catégories d'autorisation, solde négatif, écarts, traçabilité) ; création du module M17 |
| **0.3** | Validation de la v0.2 et de la **règle d'or** ; décisions D-07 à D-17 ; contrôle de cohérence inter-modules ; nouveaux concepts : **remise partielle**, **litige**, **dérogation**, **clôture provisoire / définitive**, **investigation d'écart**, **écart reporté** |
| **0.4** | Décisions D-18 à D-21 ; toutes les autres questions bloquantes **tranchées par l'architecte** (A-01 à A-22) ; lancement de l'étape 2 |

### 0.2 Décisions intégrées en v0.3

| # | Décision | Traduction dans l'architecture |
|---|---|---|
| **D-07** | **Règle d'or confirmée** : le journal ne contient que les mouvements réels d'espèces | Principe structurant n° 1 (§ 1.4) ; contrôle de cohérence (§ 9) |
| **D-08** | Une avance non régularisée **reste ouverte**, peut passer **en litige**, ne devient **jamais automatiquement** une dépense ; la retenue sur salaire est **externe** au logiciel | États *Échue* et *En litige* (M17) ; aucune conversion automatique ; § 3.6 |
| **D-09** | **Clôture provisoire avec réserve** autorisée ; **clôture définitive bloquée** tant que l'écart n'est pas traité | Deux niveaux de clôture (M10) ; notion d'**écart reporté** ; § 3.8 |
| **D-10** | Délai de régularisation **paramétrable**, **alertes**, **relances**, **plafond d'encours par bénéficiaire** ; nouvelle avance **bloquée** si une précédente est échue, **sauf dérogation approuvée et tracée** | Contrôles d'éligibilité (M17) ; objet **Dérogation** (M07) ; § 3.6.4, § 3.9 |
| **D-11** | **Interdiction absolue** de rendre le solde négatif | Aucun paramètre, aucune dérogation possible (M08) |
| **D-12** | Plafonds d'approbation **configurables par profil et responsabilité** | Matrice profil × type d'opération × montant (M02/M07) |
| **D-13** | **Clôture quotidienne** + **clôtures périodiques** | Deux types de clôture (M10) ; § 3.8 |
| **D-14** | **Avances sur salaire exclues** du périmètre initial | Hors périmètre (§ 1.5) |
| **D-15** | Un écart négatif **n'est pas automatiquement une dette du caissier** ; procédure **constat → explication → investigation → décision hiérarchique** | Cycle de l'écart enrichi (M10) ; § 3.7 |
| **D-16** | **Remise partielle** : seul le montant **réellement remis** est comptabilisé ; le non-remis reste non comptabilisé | Champ « montant remis » ≤ montant approuvé (M05/M06/M08) ; § 3.3 |
| **D-17** | Une avance ne peut être **annulée** tant que ses régularisations associées ne sont pas soldées ou annulées | Règle de blocage (M09/M17) ; § 3.6.6 — interprétation à confirmer (Q-35) |
| — | Devise : **FCFA** (exemple fourni) | ⚠️ Montants en **unités entières**, sans décimales (Q-13) |

### 0.3 Conséquences sur les modules (v0.3)

| Module | Conséquence |
|---|---|
| M02 Paramétrage | Matrice des plafonds par profil ; délais de régularisation ; plafonds d'encours ; valeurs faciales du billetage FCFA ; **suppression** de tout paramètre relatif au solde négatif |
| M05 Autorisations | Montant remis distinct du montant approuvé ; contrôles d'éligibilité des avances (délégués à M17) |
| M06 Restitutions & remb. de frais | Remise partielle pour M06b ; reliquat calculé sur le **montant remis** |
| M07 Validation | Nouvel objet **Dérogation** (demande, approbateur habilité, motif, portée unique, trace) |
| M08 Journal | Montant de l'écriture = montant remis/reçu ; distinction **date de l'événement** / **date de comptabilisation** ; interdiction absolue du solde négatif |
| M09 Annulations | Contrôle préalable des régularisations rattachées à une avance |
| M10 Clôture | Clôtures quotidienne et périodique ; niveaux provisoire/définitif ; investigation et décision hiérarchique des écarts ; écarts reportés |
| M12 Rapports | États des litiges, des dérogations, des remises partielles, des clôtures provisoires, des investigations |
| M13 Tableau de bord | Avances échues / en litige ; encours par bénéficiaire ; clôtures provisoires en attente |
| M15 Notifications | Alertes avant échéance, relances après échéance, escalade |
| M17 Avances | États *Échue* et *En litige* ; encours et plafond ; blocage et dérogation |

### 0.4 Décisions v0.4

#### Vos décisions

| # | Question | Décision | Conséquence |
|---|---|---|---|
| **D-18** | Q-13 | Devise **FCFA**, montants en **entiers** sans décimales | Le billetage (valeurs faciales) est paramétrable, ce qui couvre aussi bien le XOF que le XAF |
| **D-19** | Q-37 | **Aucune clôture quotidienne n'est exigée un jour sans mouvement** | La clôture suivante couvre toute la période écoulée depuis la précédente |
| **D-20** | Q-34 | **Une seule remise par opération** ; le montant non remis est libéré définitivement | La proposition S-10 devient une décision confirmée |
| **D-21** | Q-33 | **Aucune « régularisation externe »** dans le logiciel | Une avance ne se solde que par des justificatifs ou une restitution en espèces. Une avance récupérée par retenue sur salaire **reste ouverte** (en litige) ; une note peut être ajoutée à l'historique. Le risque correspondant est accepté (R-23) |

#### Questions tranchées par l'architecte 🔷

| # | Question | Décision | Raison |
|---|---|---|---|
| A-01 | Q-35 Annulation d'une avance | Les restitutions et compléments liés doivent être annulés **au préalable**, et les justificatifs détachés | Évite une majoration fictive du solde |
| A-02 | Q-36 Dérogations | Approuvées par les profils **Responsable financier (N2)** ou **Direction (N3)**. Le dépassement du plafond d'encours peut aussi faire l'objet d'une dérogation, avec le même circuit | Un seul mécanisme, réservé aux décideurs |
| A-03 | Q-39 Encours | L'encours **inclut** les montants approuvés non remis | Empêche de contourner le plafond |
| A-04 | Q-38 Clôture périodique | Consolide des journées **définitivement** clôturées ; comptage facultatif ; périodicités mensuelle et annuelle (hebdomadaire en option) | Pas de double travail |
| A-05 | Q-40 Décisions sur un écart | Liste du § 3.7.3 retenue ; investigation ordonnée et décision prise par un profil N2 ou plus, distinct du constatant ; au-delà d'un seuil paramétrable, décision N3 | Proportionnalité |
| A-06 | Q-41 Dépense justifiée | **Pas de remise partielle** : montant remis = montant approuvé = montant du justificatif | Pas de suivi de facture dans une caisse |
| A-07 | Q-04 Séparation des tâches | **Stricte** ; pas de mode « structure réduite » au départ | Contrôle interne d'abord |
| A-08 | Q-09 Multi-caisse | Une seule caisse exposée ; données préparées pour plusieurs caisses | Évolutivité sans surcoût |
| A-09 | Q-10 Numérotation | `TYPE-AAAA-NNNNNN` (ex. `AS-2026-000123`), attribuée **à la soumission** ; un brouillon n'a qu'une référence provisoire | Aucun trou : une opération soumise n'est jamais supprimée |
| A-10 | Q-11 Comptabilité | Export Excel des écritures avec numéros de comptes (571 Caisse et comptes de charges paramétrés par catégorie) ; pas d'intégration directe | Pas de dépendance à un logiciel comptable |
| A-11 | Q-14 Cadre légal | Hypothèse **SYSCOHADA** ; conservation de **10 ans** (paramétrable) ; à faire confirmer par votre expert-comptable (non bloquant) | Zone FCFA |
| A-12 | Q-15 Passation de caisse | **Incluse** : comptage contradictoire entre le caissier sortant et l'entrant, PV signé, écart traité comme tout écart | Responsabilité de chacun |
| A-13 | Q-17 Langue | Français | — |
| A-14 | Q-18 Justificatifs | **Numérisation obligatoire** | Traçabilité |
| A-15 | Q-20 Approvisionnement | Saisie par le caissier, **confirmation** par un approbateur, comptabilisation à la confirmation | Double contrôle léger |
| A-16 | Q-21 Nomenclature | « Restitution en caisse » / « Remboursement de frais » retenus | — |
| A-17 | Q-22 Restitution non liée | Motif obligatoire, référence facultative | Couvre les cas imprévus |
| A-18 | Q-26 Complément d'avance | Remboursé par la caisse via un remboursement de frais approuvé | — |
| A-19 | Q-27 Régularisation | Dépôts multiples autorisés | Missions longues |
| A-20 | Q-29 Seuil de tolérance | Aucun au départ : tout écart suit la procédure (paramètre prévu, fixé à 0) | Rigueur |
| A-21 | Q-31 Remboursement de frais | Justificatif obligatoire ; délai paramétrable (30 jours par défaut), au-delà approbation N2 | Demandes tardives |
| A-22 | Q-05 (bénéficiaires) | Les bénéficiaires sont des **tiers référencés** ; un compte « Demandeur » est facultatif | Pas d'obligation de compte |

Les propositions S-01 à S-15 et P-01 à P-14 sont **maintenues** et servent de base à l'étape 2.

**Questions encore ouvertes (non bloquantes)** : Q-12 (hébergement sur site ou cloud : l'architecture conteneurisée convient aux deux) et Q-16 (volumes et nombre d'utilisateurs, pour le dimensionnement).

---

## 1. Analyse et finalité du projet

### 1.1 Reformulation

Le logiciel est un **registre de trésorerie physique interne** : il tient la comptabilité d'**une seule caisse d'espèces** de l'entreprise. Il ne vend rien, n'encaisse aucun client et ne facture pas. Il répond à tout moment, de façon prouvable, à cinq questions :

1. **Combien** y a-t-il en caisse en théorie (solde théorique) et au comptage (solde physique) ?
2. **Qui** a fait entrer ou sortir de l'argent, **quand**, **pour quoi**, **qui l'a autorisé** ?
3. **Sur quelle pièce** repose chaque mouvement ?
4. **Quel argent est sorti sans être encore justifié** (avances en cours, échues, en litige) ?
5. **Qu'est-ce qui a été corrigé, annulé, régularisé ou dérogé**, par qui et pourquoi ?

### 1.2 Finalité

> Remplacer le suivi Excel par un **journal de caisse inaltérable**, dans lequel le solde est la conséquence mécanique des **mouvements réels d'espèces**, et où chaque sortie est **autorisée, justifiée (immédiatement ou par régularisation) et traçable**.

### 1.3 Apports par rapport à Excel

| Problème avec Excel | Réponse du logiciel |
|---|---|
| Lignes modifiables ou supprimables | Journal en ajout seul ; contre-passation |
| Solde recalculé à la main | Solde calculé à partir des seules écritures |
| Bons de sortie manuscrits | Autorisations générées, numérotées, vérifiables |
| Montant prévu ≠ montant réellement remis | Comptabilisation du seul montant remis |
| Avances oubliées ou cumulées | Délai, relances, plafond d'encours, blocage, litige |
| Écarts « absorbés » | Constat, explication, investigation, décision hiérarchique |
| Aucune séparation des rôles | Plafonds par profil, séparation des tâches, dérogations tracées |
| Aucune trace des changements | Historique complet de chaque objet |

### 1.4 Principes structurants ✅

1. **Règle d'or (D-07)** — Le journal de caisse ne contient **que les mouvements réels d'espèces**. Les approbations, impressions, justificatifs, constats d'écarts, dérogations, litiges, décisions et autres événements administratifs sont conservés dans l'**historique**, sans écriture financière.
2. **Journal inaltérable** — Une écriture n'est jamais modifiée ni supprimée.
3. **Comptabilisation unique** — Une opération génère au plus une écriture de comptabilisation, pour le montant **réellement** remis ou reçu (D-16).
4. **Annulation par écriture inverse** — Jamais par suppression.
5. **Solde jamais négatif** — Interdiction absolue, sans dérogation possible (D-11).
6. **Le théorique ne se recale sur le physique qu'après décision** — Un écart est traité avant toute régularisation (D-05, D-15).

### 1.5 Hors périmètre initial

| Élément | Décision |
|---|---|
| Avances sur salaire, prêts aux salariés | ✅ Exclus (D-14) |
| Retenues sur salaire | ✅ Procédure externe (D-08) |
| Multi-caisse, multi-devise, multi-site | 🟡 Non exposés ; architecture préparée (Q-09) |
| Encaissement clients, facturation, POS | ✅ Exclus dès l'origine |

---

## 2. Acteurs et responsabilités

### 2.1 Acteurs humains

| Acteur | Responsabilités |
|---|---|
| **Caissier** | Saisit les opérations ; **remet ou reçoit** les espèces et saisit le **montant réel** ; imprime les pièces ; enregistre les dépôts de régularisation ; effectue les comptages ; **constate** les écarts et rédige l'explication initiale ; prépare les clôtures. |
| **Demandeur / bénéficiaire** | Demande une sortie ; reçoit des fonds ; régularise ses avances ; restitue les reliquats ; signe les pièces. |
| **Approbateur** (selon profil et plafond — D-12) | Approuve ou rejette les opérations dans la limite de son plafond ; valide les régularisations, annulations, dérogations ; **mène ou ordonne l'investigation** d'un écart et **prend la décision hiérarchique** ; valide les clôtures définitives. |
| **Contrôleur / auditeur interne** | Lecture intégrale ; peut être désigné **investigateur** d'un écart ; exporte l'historique. |
| **Direction** | Tableau de bord et rapports ; niveau d'approbation le plus élevé. |
| **Comptable** | Exports ; catégories et imputations (Q-11). |
| **Administrateur fonctionnel** | Utilisateurs, profils, plafonds, paramètres. **Aucune** opération financière. |

### 2.2 Séparation des tâches 🟡

| Action | Caissier | Approbateur | Contrôleur | Admin |
|---|:-:|:-:|:-:|:-:|
| Créer une opération | ✔ | ✔ | — | — |
| Approuver (dans son plafond, si pas l'auteur) | — | ✔ | — | — |
| Remettre / recevoir les fonds | ✔ | — | — | — |
| Demander une dérogation | ✔ | ✔ | — | — |
| Approuver une dérogation | — | ✔ (habilité) | — | — |
| Valider une régularisation d'avance | — | ✔ | — | — |
| Mettre une avance en litige | — | ✔ | — | — |
| Constater un écart | ✔ | — | — | — |
| Investiguer un écart | — | ✔ | ✔ | — |
| Décider du traitement d'un écart | — | ✔ (supérieur au constatant) | — | — |
| Clôture quotidienne provisoire | ✔ | — | — | — |
| Clôture définitive | Prépare | ✔ | Consulte | — |
| Paramétrer plafonds et profils | — | — | — | ✔ |

> ⚠️ **S-01** : nul ne peut approuver sa propre opération, valider son propre écart ou approuver sa propre dérogation. L'assouplissement pour les petites structures reste ouvert (Q-04).

---

## 3. Architecture fonctionnelle

### 3.1 Vue d'ensemble

```mermaid
flowchart TB
  subgraph OPS["Opérations métier"]
    APP["Approvisionnement +"]
    DEP["Dépense justifiée −"]
    AUT["Autorisation de sortie −<br/>définitive · avance"]
    RES["Restitution en caisse +"]
    RBF["Remboursement de frais −"]
  end

  WF["Validation<br/>plafonds par profil · dérogations"]
  EXE["Exécution physique<br/>montant réellement remis / reçu"]
  M08["Moteur de comptabilisation<br/>unicité · solde ≥ 0 absolu"]
  J[("Journal de caisse<br/>mouvements réels uniquement")]
  ST["Solde théorique"]

  OPS --> WF --> EXE --> M08 --> J --> ST

  AVA["Avances & régularisations<br/>encours · échéance · litige"]
  AUT -- avance --> AVA
  AVA -- reliquat --> RES
  AVA -- complément --> RBF

  ANN["Annulations"] --> M08

  CPT["Comptage"] --> SP["Solde physique"]
  ST & SP --> ECA["Écart<br/>constat · explication · investigation · décision"]
  ECA -- décision validée --> M08
  ECA --> CLO["Clôtures<br/>quotidienne · périodique<br/>provisoire · définitive"]

  HIST["Historique<br/>événements administratifs"]
  WF & AVA & ECA & CLO -.-> HIST
```

### 3.2 Cycle de vie d'une opération ✅

```mermaid
stateDiagram-v2
  state "Brouillon" as BR
  state "Soumise" as SO
  state "Approuvée" as AP
  state "Rejetée" as RJ
  state "Abandonnée" as AB
  state "Expirée" as EX
  state "Comptabilisée" as CO
  state "Annulée" as AN

  [*] --> BR
  BR --> SO : soumettre
  BR --> AB : abandonner
  SO --> BR : renvoyer pour correction
  SO --> RJ : rejeter (motif)
  SO --> AP : approuver (dans le plafond du profil)
  AP --> RJ : retrait d'approbation (motif)
  AP --> EX : délai dépassé sans remise
  AP --> CO : remise/réception effective (montant réel)
  CO --> AN : contre-passation validée
```

| État | Impact sur le solde | Modifiable | Supprimable |
|---|---|---|---|
| Brouillon | Non | Oui (historisé) | Abandon tracé |
| Soumise | Non | Non | Non |
| Approuvée | Non — **engagement** du montant approuvé | Non | Non |
| Rejetée / Expirée | Non | Non | Non |
| **Comptabilisée** | **Oui — montant réellement remis/reçu** | Jamais | Jamais |
| Annulée | Écriture inverse | Jamais | Jamais |

### 3.3 Remise partielle ✅ (D-16)

**Exemple** : autorisation approuvée de 100 000 FCFA ; remise effective de 80 000 FCFA.

| Élément | Valeur | Effet |
|---|---|---|
| Montant approuvé | 100 000 | Engagement tant que non remis ; aucune écriture |
| Montant remis | 80 000 | **Écriture unique de −80 000** |
| Non remis | 20 000 | **Aucune écriture** ; l'engagement correspondant est **libéré** |
| Montant de l'avance à régulariser (si avance) | **80 000** | Base du reliquat, du solde de l'avance et de l'encours |

**Règles associées** :

- 0 < montant remis ≤ montant approuvé ; une remise supérieure exige une nouvelle approbation.
- Une remise partielle exige un **motif** (ex. solde insuffisant, besoin réduit).
- Le contrôle « solde ≥ 0 » porte sur le **montant remis** : une remise partielle permet de servir une demande lorsque le solde ne couvre pas la totalité.
- ✅ **D-20** : une opération ne donne lieu qu'à **une seule remise**. Le non-remis est **libéré définitivement** ; s'il faut verser le complément plus tard, on crée une nouvelle demande.
- La remise partielle s'applique aux sorties définitives, aux avances et aux remboursements de frais. La dépense justifiée n'admet pas de remise partielle (A-06).

### 3.4 Catalogue des opérations

| Opération | Sens | Pièce | Comptabilisation | Statut |
|---|---|---|---|---|
| Approvisionnement | + | Pièce de provenance | Réception effective (montant reçu) | ✅ |
| Dépense justifiée | − | Justificatif externe | Remise effective | ✅ |
| Autorisation — sortie définitive | − | Autorisation générée | Remise effective (montant remis) | ✅ |
| Autorisation — avance à régulariser | − | Autorisation générée + justificatifs ultérieurs | Remise effective (montant remis) | ✅ |
| Restitution en caisse | + | Reçu généré | Réception effective | ✅ |
| Remboursement de frais | − | Justificatif externe | Remise effective | ✅ |
| Annulation | Inverse | Motif + lien | Validation de l'annulation | ✅ |
| Régularisation d'écart | ± | PV d'écart + décision | Validation de la décision | ✅ |
| Ouverture (reprise Excel) | + | PV de comptage initial | Validation de la reprise | 🟡 |

### 3.5 Restitutions et remboursements de frais ✅ (D-02)

| | Restitution en caisse | Remboursement de frais |
|---|---|---|
| Sens | Entrée (+) | Sortie (−) |
| Définition | De l'argent revient dans la caisse | La caisse rembourse un salarié ou un tiers ayant payé une dépense de l'entreprise |
| Cas | Reliquat d'avance ; trop-perçu ; restitution consécutive à une décision sur un écart | Frais avancés ; complément d'avance (J > A) |
| Pièce | Reçu de caisse généré | Justificatif externe |
| Circuit | Réception → comptabilisation | Saisie → approbation → remise (éventuellement partielle) → comptabilisation |

### 3.6 Avances à régulariser ✅ (D-03, D-08, D-10, D-17)

#### 3.6.1 Notations

**A** = montant **remis** (et non approuvé) · **J** = justificatifs acceptés · **R** = reliquats restitués · **C** = compléments versés.

**Solde de l'avance = A − J − R + C.** L'avance est régularisée lorsque ce solde vaut 0 et que la régularisation est validée.

#### 3.6.2 Cycle de vie

```mermaid
stateDiagram-v2
  state "Approuvée" as AP
  state "Remise" as RE
  state "En régularisation" as ER
  state "À valider" as AV
  state "Régularisée" as RG
  state "Échue" as EC
  state "En litige" as LI
  state "Annulée" as AN

  [*] --> AP
  AP --> RE : remise effective (écriture − A)
  RE --> ER : dépôt (justificatifs et/ou reliquat)
  ER --> ER : dépôts partiels
  ER --> AV : solde = 0 déclaré
  AV --> ER : refus (motif)
  AV --> RG : validation
  RE --> EC : délai dépassé
  ER --> EC : délai dépassé
  EC --> ER : dépôt
  EC --> LI : décision de l'approbateur (motif)
  LI --> ER : dépôt ultérieur
  RE --> AN : annulation (conditions § 3.6.6)
  RG --> [*]
```

- Une avance **échue** ou **en litige** reste **ouverte** indéfiniment. Elle ne se transforme **jamais automatiquement** en dépense (D-08).
- Le litige n'a **aucun effet sur le journal** : c'est un statut administratif tracé.
- ✅ **D-21** : on ne sort du litige **que** par dépôt de justificatifs ou restitution en espèces. Aucune régularisation externe n'est prévue : une avance récupérée par retenue sur salaire reste ouverte dans le logiciel (R-23).

#### 3.6.3 Mécanique de régularisation

| Situation | Écriture au journal | Événement administratif (historique) |
|---|---|---|
| Remise | **− A** (une seule fois) | Signature du bénéficiaire |
| Dépôt de justificatifs | **Aucune** | Rattachement, imputation par nature |
| Restitution du reliquat | **+ R** (restitution liée, R ≤ solde de l'avance) | Reçu |
| J > A | **− C** (remboursement de frais lié, approuvé) | Approbation du complément |
| Manquant persistant | **Aucune** | Échéance, relances, litige |
| Retenue sur salaire (externe) | **Aucune** | Hors logiciel ; l'avance reste ouverte (D-21) ; une note libre peut être ajoutée à l'historique |

#### 3.6.4 Éligibilité d'une nouvelle avance ✅ (D-10)

Contrôles appliqués à la **demande**, à l'**approbation** et à nouveau à la **remise** (la situation peut changer entre-temps) :

| Contrôle | Règle | Si non satisfait |
|---|---|---|
| Avance échue | Le bénéficiaire n'a aucune avance *Échue* ou *En litige* | **Blocage**, sauf **dérogation approuvée et tracée** |
| Plafond d'encours | Encours du bénéficiaire + nouvelle demande ≤ plafond | Blocage, sauf dérogation (⚠️ Q-36) |

⚠️ **S-11 — Calcul de l'encours** : somme des **soldes des avances remises non régularisées** + **montants approuvés non encore remis**. Les avances en litige restent comprises dans l'encours (Q-39).

#### 3.6.5 Délais, alertes et relances ✅ (D-10)

| Événement | Moment (paramétrable) | Destinataires 🟡 |
|---|---|---|
| Alerte préventive | N jours avant l'échéance | Bénéficiaire |
| Passage à *Échue* | À l'échéance | Bénéficiaire, caissier |
| Relance | Tous les N jours après échéance | Bénéficiaire |
| Escalade | Après N relances | Approbateur, hiérarchie |

Le délai est paramétrable globalement et peut être fixé **par avance** lors de l'approbation (🟡).

#### 3.6.6 Annulation d'une avance ✅ (D-17)

Une avance ne peut être annulée que si **aucune régularisation rattachée n'est en cours**. ⚠️ Interprétation proposée (Q-35), plus stricte, pour protéger le solde :

| Élément rattaché | Condition préalable à l'annulation de l'avance |
|---|---|
| Restitution de reliquat comptabilisée (+R) | **Doit être annulée** au préalable |
| Complément comptabilisé (−C) | **Doit être annulé** au préalable |
| Justificatifs rattachés | Doivent être **détachés** (événement tracé) |
| Dépôt *À valider* | Doit être refusé ou retiré |

**Justification** : si l'on annulait (+A) une avance dont le reliquat (+R) reste comptabilisé, le solde théorique serait majoré de R, alors que ces espèces sont déjà comptées. L'annulation de l'avance ne sert qu'à corriger une **erreur** (par exemple des fonds enregistrés comme remis qui ne l'ont jamais été).

### 3.7 Soldes, écarts et investigation ✅ (D-05, D-15)

#### 3.7.1 Définitions

| Notion | Définition |
|---|---|
| Solde théorique | Somme des écritures du journal |
| Solde physique | Comptage par billetage FCFA, daté, attribué |
| Écart brut | Physique − théorique |
| **Écart reporté** | Écarts antérieurs constatés mais non encore régularisés |
| **Écart nouveau** | Écart brut − écarts reportés |

⚠️ **S-12** : la notion d'**écart reporté** est indispensable dès lors qu'une clôture provisoire (D-09) laisse un écart non régularisé. Sinon, le même écart serait de nouveau constaté à chaque clôture quotidienne suivante.

#### 3.7.2 Cycle de l'écart

```mermaid
stateDiagram-v2
  state "Constaté" as CS
  state "Expliqué" as EP
  state "En investigation" as IV
  state "Décision proposée" as DP
  state "Décidé" as DC
  state "Régularisé" as RG
  state "Résolu sans écriture" as RS

  [*] --> CS : comptage ≠ théorique
  CS --> EP : explication du caissier
  EP --> IV : investigation ordonnée
  EP --> DP : explication suffisante
  IV --> DP : conclusions
  DP --> IV : complément demandé
  DP --> DC : décision hiérarchique
  DC --> RG : écriture d'écart (manquant − / excédent +)
  DC --> RS : cause = opération oubliée ou erronée, traitée par la voie normale
```

#### 3.7.3 Décisions hiérarchiques possibles 🟡 (Q-40)

| Décision | Effet sur le journal | Effet administratif |
|---|---|---|
| Opération oubliée ou erronée identifiée | L'opération réelle est saisie ou annulée par la voie normale | Écart *Résolu sans écriture* |
| Manquant constaté comme **perte de caisse** | Écriture **ECM** (−) | Imputée en charge (catégorie dédiée) |
| Excédent constaté | Écriture **ECE** (+) | — |
| Responsabilité d'une personne retenue | Écriture ECM (−), puis éventuellement **restitution** (+) si la personne rembourse en espèces | Décision tracée ; toute retenue sur salaire est **externe** |

- ✅ Un manquant **n'est jamais** automatiquement imputé au caissier (D-15).
- ⚠️ **S-13** : les écritures issues d'une décision (ECM/ECE, opération oubliée) sont **datées du jour de leur comptabilisation** (période ouverte). Elles sont liées à l'écart d'origine et portent la **date de l'événement** à titre informatif. Aucune écriture n'est rétro-datée dans une période close, même provisoirement.
- Le solde physique étant ≥ 0, une écriture ECM ne peut pas rendre le solde négatif.

### 3.8 Clôtures ✅ (D-09, D-13)

#### 3.8.1 Deux types × deux niveaux

| | **Provisoire** (avec réserve) | **Définitive** |
|---|---|---|
| **Quotidienne** | Comptage du jour ; écart non traité accepté **avec réserve** | Aucun écart nouveau ouvert pour ce jour |
| **Périodique** (semaine, mois…) | Toutes les journées clôturées, au moins provisoirement | Toutes les journées de la période définitivement clôturées |

#### 3.8.2 Effets

| Niveau | Effets |
|---|---|
| Provisoire | Le solde théorique et le comptage sont figés ; l'écart est enregistré et **reporté** ; un PV « avec réserve » est émis ; **aucune nouvelle opération** ne peut être datée de ce jour ; le jour suivant s'ouvre |
| Définitive | Verrouillage total ; PV définitif (mentionnant les écarts et les références de leur traitement) ; plus aucune modification administrative possible sur la période |

#### 3.8.3 Règles

- ✅ Une clôture définitive est **bloquée** tant qu'un écart de la période n'est pas *Régularisé* ou *Résolu*.
- ⚠️ **S-14** : les clôtures définitives respectent l'**ordre chronologique** : le jour J ne peut être clôturé définitivement avant J−1.
- ⚠️ **S-15** : si l'écart est nul, la clôture quotidienne passe directement en définitive, sans approbation ; avec écart, elle reste provisoire jusqu'à décision.
- Les avances ouvertes et les engagements ne bloquent aucune clôture : ils figurent au PV.
- ✅ **D-19** : aucune clôture quotidienne n'est exigée un jour sans mouvement ; la clôture suivante couvre la période écoulée depuis la précédente.
- 🔷 **A-04** : la clôture périodique consolide des journées définitivement clôturées ; le comptage y est facultatif.

### 3.9 Dérogations 🟡 (D-10)

La dérogation est un **objet administratif** (aucune écriture) :

| Attribut | Contenu |
|---|---|
| Type | Avance malgré une avance échue ; dépassement du plafond d'encours (Q-36) |
| Portée | **Une seule opération** désignée |
| Demandeur / approbateur | Personnes distinctes ; approbateur **habilité** par son profil |
| Motif | Obligatoire |
| Validité | Limitée dans le temps (🟡) |
| Trace | Historique et rapport dédié |

✅ **Aucune dérogation n'existe pour le solde négatif** (D-11).

### 3.10 Historique ✅ (D-06, D-07)

Chaque objet (opération, avance, écart, clôture, dérogation) possède une **ligne de vie** en ajout seul : création, modifications, soumission, approbation ou rejet, remise (montant approuvé/remis, motif d'écart), annulation, dépôts de régularisation, échéance, relances, litige, constat, explication, investigation, décision, clôtures, impressions et duplicatas, exports.

---

## 4. Architecture technique

*Inchangée sur le fond depuis la v0.2. Les ajustements v0.3 sont marqués.*

### 4.1 Principes

Application web · monolithe modulaire · PostgreSQL transactionnel · journal et historique en ajout seul garantis par la base · montants exacts · sécurité par défaut · préparation multi-caisse non exposée.

### 4.2 Pile recommandée 🟡

| Couche | Recommandation | Alternative |
|---|---|---|
| Front-end | React + TypeScript | Vue 3 + TypeScript |
| Back-end | TypeScript — NestJS | Django ; ASP.NET Core |
| Base | PostgreSQL 16+ | — |
| Fichiers | Stockage objet compatible S3 (MinIO) | Système de fichiers chiffré |
| PDF / Excel | Rendu HTML → PDF côté serveur ; `.xlsx` côté serveur | — |
| Identité | Comptes locaux + MFA ; SSO OpenID Connect en option | — |
| Autorisation | RBAC + **matrice de plafonds par profil** (v0.3) + règles métier | — |
| Tâches | File adossée à PostgreSQL : intégrité, **échéances, relances, escalades** (v0.3) | — |
| Déploiement | Docker Compose | Kubernetes |

### 4.3 Mécanismes d'intégrité

| Exigence | Mécanisme |
|---|---|
| Journal et historique inaltérables | Déclencheurs refusant la modification et la suppression |
| Comptabilisation unique | Unicité « (opération, type d'écriture) » ; idempotence de l'action « Fonds remis/reçus » |
| **Montant réel (v0.3)** | Contrainte 0 < montant remis ≤ montant approuvé ; écriture = montant remis |
| **Solde ≥ 0 absolu (v0.3)** | Contrôle dans la transaction de l'écriture, verrou exclusif sur la caisse ; **aucun chemin de contournement** dans le code, et contrainte également vérifiée en base |
| **Éligibilité des avances (v0.3)** | Revérifiée dans la transaction de remise (encours, échéances, dérogation valide et non consommée) |
| **Dates (v0.3)** | Date de l'événement ≠ date de comptabilisation ; aucune écriture dans une journée clôturée |
| Montants FCFA | ✅ Entiers, sans décimales (D-18) |
| Détection de falsification | Chaînage par empreinte ; contrôle quotidien |
| Numérotation | Sans trou, par type et exercice (Q-10) |

---

## 5. Risques fonctionnels et financiers

| # | Risque | Gravité | Mesures |
|---|---|---|---|
| R-01 | Double comptabilisation | Critique | Règle d'or ; unicité ; justificatifs d'avance sans écriture |
| R-02 | Fraude interne | Critique | Plafonds par profil, séparation des tâches, signature |
| R-03 | Modification a posteriori | Critique | Ajout seul, chaînage |
| R-04 | Écart absorbé sans explication | Élevée | Constat, explication, investigation, décision |
| R-05 | Solde négatif | Élevée | Interdiction absolue, sans contournement |
| R-06 | Remises simultanées | Élevée | Verrou exclusif |
| R-07 | Justificatif réutilisé | Élevée | Empreinte, alerte de doublon |
| R-08 | Autorisation falsifiée | Moyenne | Numéro, QR code, duplicata |
| R-09 | Antidatage | Moyenne | Date de comptabilisation imposée |
| R-10 | Solde d'ouverture erroné | Élevée | Reprise validée après comptage |
| R-11 | Annulations abusives | Moyenne | Motif, validation, rapport |
| R-12 | Avances cumulées ou jamais régularisées | Élevée | Délai, relances, plafond d'encours, blocage, litige |
| R-13 | **Dérogations banalisées** (v0.3) | Moyenne | Portée unique, habilitation, motif, rapport des dérogations |
| R-14 | **Montant remis différent du montant saisi** (v0.3) | Moyenne | Saisie du montant réel, motif, signature du bénéficiaire sur ce montant |
| R-15 | **Clôtures provisoires qui s'accumulent** (v0.3) | Moyenne | Alerte au-delà de N jours ; clôture périodique bloquée tant que les jours ne sont pas définitifs |
| R-16 | **Mise en cause injustifiée du caissier** (v0.3) | Moyenne | Procédure contradictoire, décision hiérarchique tracée |
| R-17 | **Annulation d'une avance faussant le solde** (v0.3) | Élevée | Annulation préalable des régularisations comptabilisées (§ 3.6.6) |
| R-18 | **Annulation légitime d'une entrée bloquée** faute de solde (v0.3) | Faible | Procédure : approvisionnement préalable ; message explicite |
| R-19 | Perte de données | Critique | Sauvegardes chiffrées, tests de restauration |
| R-20 | Accès non autorisé | Élevée | Comptes nominatifs, MFA |
| R-21 | Non-adoption | Élevée | Ergonomie, formation |
| R-22 | Non-conformité légale | Moyenne | Avis de l'expert-comptable (A-11) |
| R-23 | **Avance récupérée hors caisse** (retenue sur salaire) restant ouverte indéfiniment : encours faussé, bénéficiaire bloqué | Moyenne | Risque accepté (D-21) : note dans l'historique, rapport des litiges ; dérogation possible pour une nouvelle avance. Une « clôture administrative du litige » pourra être étudiée plus tard |

---

## 6. Règles de gestion

### 6.1 Solde et journal

| Code | Règle | Statut |
|---|---|---|
| RG-01 | Le solde théorique est exclusivement la somme des écritures. | ✅ |
| RG-02 | **Le journal ne contient que les mouvements réels d'espèces** ; tout événement administratif va dans l'historique. | ✅ D-07 |
| RG-03 | Une opération génère au plus une écriture de comptabilisation. | ✅ |
| RG-04 | Une écriture n'est jamais modifiée ni supprimée. | ✅ |
| RG-05 | Une écriture porte : n°, date de comptabilisation, date de l'événement, date/heure de saisie, type, montant, sens, solde avant/après, origine, utilisateur. | 🟡 |
| RG-06 | **Aucune écriture ne peut rendre le solde négatif. Interdiction absolue, sans paramètre ni dérogation.** | ✅ D-11 |
| RG-07 | Montant strictement positif, en FCFA entiers ; le sens dépend du type. | ✅ D-18 |
| RG-08 | Une opération approuvée non remise constitue un engagement, sans impact sur le solde. | ✅ |
| RG-09 | Avertissement à l'approbation si le solde est insuffisant ; blocage à la remise. | 🟡 |

### 6.2 Opérations et remise

| Code | Règle | Statut |
|---|---|---|
| RG-10 | Brouillon modifiable (historisé) ou abandonnable. | ✅ |
| RG-11 | Aucune suppression après soumission. | ✅ |
| RG-12 | Dépense justifiée : justificatif obligatoire. | ✅ |
| RG-13 | Autorisation générée, numérotée, avec catégorie définitive ou avance. | ✅ |
| RG-14 | Catégorie figée à la remise. | 🟡 |
| RG-15 | **Le montant comptabilisé est le montant réellement remis ou reçu.** | ✅ D-16 |
| RG-16 | 0 < montant remis ≤ montant approuvé ; motif obligatoire si inférieur. | ✅ / 🟡 (motif) |
| RG-17 | Le non-remis n'est pas comptabilisé et libère l'engagement ; une seule remise par opération. | ✅ D-20 |
| RG-18 | Le bénéficiaire signe pour le **montant remis**. | 🟡 |
| RG-19 | Restitution = entrée ; remboursement de frais = sortie avec justificatif et approbation. | ✅ |
| RG-20 | Réimpression marquée « DUPLICATA ». | 🟡 |
| RG-21 | Aucune opération ne peut être datée d'une journée clôturée (provisoirement ou définitivement). | 🟡 |
| RG-22 | Alerte de doublon probable. | 🟡 |

### 6.3 Validation, plafonds et dérogations

| Code | Règle | Statut |
|---|---|---|
| RG-25 | Nul n'approuve sa propre opération, son propre écart ou sa propre dérogation. | 🟡 (Q-04) |
| RG-26 | **Plafonds d'approbation configurables par profil et par type d'opération.** | ✅ D-12 |
| RG-27 | Au-delà du plafond d'un profil, l'approbation remonte au niveau supérieur. | 🟡 |
| RG-28 | Motif obligatoire pour tout rejet, retrait, refus ou dérogation. | 🟡 |
| RG-29 | Expiration d'une approbation non exécutée après N jours. | 🟡 |
| RG-30 | Une dérogation porte sur une seule opération, est approuvée par un profil habilité, a une durée de validité et est tracée. | ✅ D-10 / 🟡 (modalités) |

### 6.4 Annulations

| Code | Règle | Statut |
|---|---|---|
| RG-31 | Annulation = écriture inverse du **montant comptabilisé**, liée à l'origine. | ✅ |
| RG-32 | Motif et utilisateur responsable obligatoires ; validation par un tiers. | ✅ / 🟡 |
| RG-33 | Une seule annulation par opération ; une annulation n'est pas annulable. | 🟡 |
| RG-34 | Correction = annulation + ressaisie. | 🟡 |
| RG-35 | L'annulation est datée du jour de sa comptabilisation. | 🟡 |
| RG-36 | L'annulation d'une entrée est soumise à RG-06. | ✅ |
| RG-37 | **Une avance n'est annulable que si ses régularisations sont soldées ou annulées** ; les restitutions et compléments comptabilisés doivent être annulés au préalable. | ✅ D-17 / ⚠️ Q-35 |

### 6.5 Écarts et clôtures

| Code | Règle | Statut |
|---|---|---|
| RG-40 | Solde physique issu d'un comptage par billetage, daté et attribué. | ✅ |
| RG-41 | Tout écart est enregistré, même s'il est résolu. | ✅ |
| RG-42 | Procédure : constat → explication → investigation (si ordonnée) → décision hiérarchique. | ✅ D-15 |
| RG-43 | Un manquant n'est jamais imputé automatiquement au caissier. | ✅ D-15 |
| RG-44 | Aucune écriture d'écart avant décision hiérarchique validée. | ✅ |
| RG-45 | La décision est prise par un utilisateur de niveau supérieur au constatant. | 🟡 |
| RG-46 | Les écritures issues d'une décision sont datées du jour de comptabilisation. | ⚠️ S-13 |
| RG-47 | Écart nouveau = écart brut − écarts reportés. | ⚠️ S-12 |
| RG-48 | **Clôture quotidienne obligatoire les jours avec mouvement** ; clôtures périodiques possibles. | ✅ D-13 / D-19 |
| RG-49 | **Clôture provisoire avec réserve autorisée ; clôture définitive bloquée tant que l'écart n'est pas traité.** | ✅ D-09 |
| RG-50 | Les clôtures définitives suivent l'ordre chronologique. | ⚠️ S-14 |
| RG-51 | Clôture périodique définitive seulement si toutes ses journées sont définitives. | 🟡 |
| RG-52 | Avances ouvertes et engagements figurent au PV sans bloquer la clôture. | 🟡 |
| RG-53 | Reprise Excel par une écriture d'ouverture validée. | 🟡 |

### 6.6 Traçabilité

| Code | Règle | Statut |
|---|---|---|
| RG-55 | Historique complet de chaque objet, en ajout seul. | ✅ |
| RG-56 | Comptes nominatifs ; utilisateurs désactivés jamais supprimés. | 🟡 |
| RG-57 | Numérotation sans trou par type et exercice. | 🟡 (Q-10) |
| RG-58 | Justificatif non retirable après comptabilisation ou validation, sauf détachement tracé lors d'une annulation (RG-37). | 🟡 |

### 6.7 Avances

| Code | Règle | Statut |
|---|---|---|
| RG-60 | Avance comptabilisée une seule fois, pour le **montant remis**. | ✅ D-03 / D-16 |
| RG-61 | Les justificatifs d'avance ne génèrent aucune écriture. | ✅ D-07 |
| RG-62 | Reliquat = restitution liée, ≤ solde de l'avance. | ✅ |
| RG-63 | Complément (J > A) = remboursement de frais lié, approuvé. | 🟡 (Q-26) |
| RG-64 | Solde de l'avance = A − J − R + C. | ✅ D-21 |
| RG-65 | Régularisation validée par un approbateur lorsque le solde vaut 0. | 🟡 |
| RG-66 | **Délai de régularisation paramétrable ; alertes avant échéance ; relances après échéance.** | ✅ D-10 |
| RG-67 | Régularisation en plusieurs dépôts. | 🟡 (Q-27) |
| RG-68 | **Une avance non régularisée reste ouverte, peut passer en litige, ne devient jamais automatiquement une dépense.** | ✅ D-08 |
| RG-69 | Toute retenue sur salaire est une procédure externe. | ✅ D-08 |
| RG-70 | **Plafond d'encours par bénéficiaire.** | ✅ D-10 |
| RG-71 | **Nouvelle avance bloquée si une avance du bénéficiaire est échue (ou en litige) et non régularisée, sauf dérogation approuvée et tracée.** | ✅ D-10 |
| RG-72 | Contrôles d'éligibilité à la demande, à l'approbation et à la remise. | 🟡 |
| RG-73 | Encours = soldes des avances remises non régularisées + approuvé non remis. | ⚠️ S-11 (Q-39) |

---

## 7. Modules et sous-modules

| Code | Module | Sous-modules | v0.3 |
|---|---|---|---|
| M01 | Sécurité & utilisateurs | Authentification, MFA, SSO · Utilisateurs · **Profils et responsabilités** · Séparation des tâches | Modifié |
| M02 | Paramétrage & référentiels | Entreprise · Caisse (FCFA, ouverture) · **Billetage FCFA** · Catégories · Tiers · **Matrice des plafonds par profil** · **Délais (expiration, régularisation, relances, escalade)** · **Plafonds d'encours** · Numérotation · Périodes · Modèles d'impression | Modifié |
| M03 | Approvisionnements | Saisie · Réception (montant reçu) · Pièce | — |
| M04 | Dépenses justifiées | Saisie · Justificatifs · Imputation · Doublons | — |
| M05 | Autorisations de sortie | Demande (catégorie) · Approbation · Impression · **Remise (montant remis, motif)** · Expiration · Vérification | Modifié |
| M06 | Restitutions & remboursements de frais | M06a Restitutions · M06b Remboursements de frais (**remise partielle**) | Modifié |
| M07 | Validation (transverse) | Moteur d'états · **Plafonds par profil** · Files d'approbation · Délégation · **Dérogations** | Modifié |
| M08 | Journal & solde (noyau) | Comptabilisation · Catalogue des écritures · Journal · Solde · **Solde ≥ 0 absolu** · **Dates événement / comptabilisation** · Chaînage | Modifié |
| M09 | Annulations | Demande · Validation · Contre-passation · Correction · **Pré-contrôle des avances** | Modifié |
| M10 | Clôtures & écarts | Comptage · **Écarts (constat, explication, investigation, décision)** · **Écarts reportés** · **Clôture quotidienne / périodique** · **Provisoire / définitive** · PV | Modifié |
| M11 | Gestion documentaire | Stockage · Empreinte · Visionneuse · PDF · Duplicatas | — |
| M12 | Rapports & exports | Journal · Brouillard · Flux de caisse · Dépenses par nature · Avances (en cours, échues, **litiges**) · **Encours par bénéficiaire** · **Dérogations** · **Remises partielles** · Écarts et **investigations** · **Clôtures provisoires** · Annulations · PDF/Excel | Modifié |
| M13 | Tableau de bord | Solde · Engagements · Solde disponible après engagements · Avances échues / en litige · **Clôtures provisoires en attente** · Écarts en cours · Actions à faire | Modifié |
| M14 | Historique & audit | Ligne de vie · Actions · Connexions · Export | — |
| M15 | Notifications | **Alertes avant échéance · Relances · Escalade** · Approbations · Écarts · Clôtures | Modifié |
| M16 | Administration technique | Sauvegardes · Supervision · Reprise Excel | — |
| M17 | Avances & régularisations | Registre · Dépôts · Reliquat (via M06a) · Complément (via M06b) · Solde de l'avance · **Échéance, litige** · **Encours et plafond** · **Contrôle d'éligibilité** | Modifié |
| ~~M18~~ | ~~Avances sur salaire~~ | Hors périmètre (D-14) | Exclu |

### 7.1 Catalogue des écritures (M08)

| Code | Type | Sens | Origine | Montant |
|---|---|---|---|---|
| OUV | Ouverture | + | M16 | Comptage initial |
| APP | Approvisionnement | + | M03 | Reçu |
| DEP | Dépense justifiée | − | M04 | Remis |
| SOD | Sortie définitive | − | M05 | **Remis** |
| AVA | Avance | − | M05 | **Remis** |
| RES | Restitution (dont reliquat) | + | M06a | Reçu |
| RBF | Remboursement de frais (dont complément) | − | M06b | **Remis** |
| ECM | Écart — manquant | − | M10 | Décidé |
| ECE | Écart — excédent | + | M10 | Décidé |
| ANN | Contre-passation | Inverse | M09 | Montant comptabilisé de l'origine |

**N'écrivent jamais au journal** ✅ : approbation, rejet, retrait, expiration, libération du non-remis, impression, justificatif, dépôt documentaire, échéance, relance, litige, dérogation, note sur une procédure externe, comptage, constat, explication, investigation, décision (seule son exécution écrit), clôture.

---

## 8. Dépendances entre modules

```mermaid
flowchart BT
  M01["M01 Sécurité"]
  M14["M14 Historique"]
  M02["M02 Paramétrage"]
  M11["M11 Documents"]
  M08["M08 Journal"]
  M07["M07 Validation & dérogations"]
  M03["M03 Approvisionnements"]
  M04["M04 Dépenses"]
  M05["M05 Autorisations"]
  M06["M06 Restitutions & remb."]
  M17["M17 Avances"]
  M09["M09 Annulations"]
  M10["M10 Clôtures & écarts"]
  M12["M12 Rapports"]
  M13["M13 Tableau de bord"]
  M15["M15 Notifications"]

  M14 --> M01
  M02 --> M01
  M08 --> M02
  M07 --> M02
  M11 --> M01
  M03 --> M07 & M08
  M04 --> M07 & M08 & M11
  M05 --> M07 & M08 & M11 & M17
  M06 --> M07 & M08 & M11
  M17 --> M06 & M07 & M11
  M09 --> M07 & M08 & M17
  M10 --> M07 & M08 & M11
  M12 --> M08 & M10 & M17
  M13 --> M08 & M07 & M10 & M17
  M15 --> M07 & M10 & M17
```

*(La flèche signifie « dépend de ».)*

**Changements v0.3** :

- **M05 → M17** : M05 interroge M17 pour le contrôle d'éligibilité d'une avance (échéance, encours, dérogation).
- **M09 → M17** : M09 interroge M17 avant d'annuler une avance.
- M17 ne dépend plus directement de M05, pour éviter une dépendance circulaire : il reçoit l'avance par un **événement « avance remise »** émis par M08/M05.

### 8.1 Règles d'architecture structurantes

1. **Seul M08** écrit au journal et calcule le solde ; il applique unicité, montant réel, solde ≥ 0 absolu et interdiction de dater dans une journée close.
2. **M17 n'écrit jamais** au journal ; il crée des opérations M06a/M06b liées.
3. **M10 n'écrit** qu'en exécution d'une décision hiérarchique, via M08.
4. **M07 porte toutes les décisions** (approbations, dérogations, décisions d'écart) ; aucune décision n'écrit directement au journal.
5. **M14 reçoit tous les événements.**

### 8.2 Ordre de réalisation 🟡

| Lot | Contenu |
|---|---|
| 0 | M01, M14, M02 minimal (profils, plafonds), M16 sauvegardes |
| 1 | M08, M03, M04, M11 — solde fiable et jamais négatif |
| 2 | M07 (plafonds par profil), M05 sorties définitives avec remise partielle |
| 3 | M05 avances, M17 (échéance, encours, blocage, dérogations, litige), M06a, M06b, M09 |
| 4 | M10 (clôture quotidienne, écarts et investigation, provisoire/définitive, périodique) |
| 5 | M12, M13, M15 (relances, escalades) |
| 6 | Reprise Excel, recette, formation, mise en production |

---

## 9. Vérification de cohérence M05 · M06 · M08 · M10 · M17

### 9.1 Responsabilités et frontières

| Module | Possède | Écrit au journal ? | Ne fait jamais |
|---|---|---|---|
| **M05** | La demande, l'approbation, la catégorie, la remise (montant remis) d'une autorisation | Oui, via M08 : SOD, AVA | Suivre la régularisation ; décider de l'éligibilité seul |
| **M06** | Restitutions (M06a) et remboursements de frais (M06b), liés ou non à une avance | Oui, via M08 : RES, RBF | Calculer le solde d'une avance |
| **M08** | Le journal, le solde, les contrôles financiers | **Seul** module qui écrit | Connaître les règles métier des avances ou des écarts |
| **M10** | Comptages, écarts, investigations, décisions, clôtures | Oui, via M08 : ECM, ECE (après décision) | Recaler le solde sans décision ; dater dans une journée close |
| **M17** | Le cycle de l'avance, son solde, l'encours, l'éligibilité, l'échéance, le litige | **Non** | Créer une écriture ; convertir une avance en dépense |

### 9.2 Matrice des interactions

| De → vers | Interaction | Contrôle de cohérence |
|---|---|---|
| M05 → M17 | « Ce bénéficiaire est-il éligible à une avance de X ? » (demande, approbation, remise) | Réponse : éligible / bloqué (motif) / éligible par dérogation n° Y |
| M05 → M08 | « Comptabiliser la remise de l'autorisation n° Z pour un montant M » | M08 vérifie : M ≤ approuvé, solde − M ≥ 0, unicité, journée ouverte |
| M08 → M17 | Événement « avance n° Z remise pour M » | M17 ouvre l'avance avec **A = M** (montant remis) |
| M17 → M06a | Création d'une restitution liée (reliquat R) | M17 vérifie R ≤ solde de l'avance **avant** ; M08 comptabilise à la réception |
| M17 → M06b | Création d'un complément lié (C) | Approbation via M07 ; M08 vérifie le solde ≥ 0 |
| M06 → M08 | Comptabilisation RES / RBF | Idem M05 → M08 |
| M08 → M17 | Événement « restitution / complément comptabilisé ou annulé » | M17 recalcule le solde de l'avance |
| M09 → M17 | « L'avance n° Z est-elle annulable ? » | Non si RES/RBF lié non annulé, justificatif rattaché ou dépôt en attente |
| M09 → M08 | Contre-passation | Montant = montant comptabilisé de l'origine ; RG-06 si l'annulation porte sur une entrée |
| M10 → M08 | Lecture du solde théorique à l'instant de la clôture | Instantané cohérent (lecture transactionnelle) |
| M10 → M07 → M08 | Décision d'écart puis écriture ECM/ECE | Aucune écriture sans décision ; datée du jour |
| M10 ← M17 | Liste des avances ouvertes, échues, en litige, pour le PV | Lecture seule ; aucun blocage de clôture |

### 9.3 Scénarios de contrôle (de bout en bout)

| # | Scénario | Écritures au journal | Solde avance | Verdict |
|---|---|---|---|---|
| S1 | Avance approuvée 100 000, remise 80 000, justificatifs 70 000, reliquat 10 000 | AVA −80 000 ; RES +10 000 | 80 000 − 70 000 − 10 000 = **0** | ✅ Net caisse −70 000 = dépenses justifiées ; non-remis 20 000 jamais comptabilisé |
| S2 | Avance remise 80 000, justificatifs 95 000 | AVA −80 000 ; RBF −15 000 (approuvé) | 80 000 − 95 000 + 15 000 = **0** | ✅ Net caisse −95 000 = justificatifs |
| S3 | Avance remise 80 000, justificatifs 50 000, rien d'autre, délai dépassé | AVA −80 000 | **30 000** → Échue → En litige | ✅ Aucune conversion automatique ; nouvelle avance bloquée sauf dérogation |
| S4 | Annulation de l'avance de S1 | Refusée tant que RES +10 000 n'est pas annulée et que les justificatifs ne sont pas détachés | — | ✅ Évite une majoration fictive du solde de 10 000 |
| S5 | Avance enregistrée comme remise par erreur (fonds jamais sortis) | AVA −80 000 ; ANN +80 000 | Annulée | ✅ Cas légitime d'annulation |
| S6 | Solde 60 000 ; autorisation approuvée 100 000 | Remise totale refusée ; remise partielle possible ≤ 60 000 | — | ✅ Solde jamais négatif |
| S7 | Comptage J : manquant 5 000 ; clôture provisoire ; comptage J+1 : manquant total 5 000 | Aucune (J) ; aucune (J+1) | — | ✅ Écart nouveau J+1 = 5 000 − 5 000 reportés = 0 ; J+1 clôturable définitivement **après** J (S-14) |
| S8 | Décision sur S7 : perte de caisse | ECM −5 000, daté du jour de la décision | — | ✅ J et J+1 passent en définitive ; aucune écriture rétro-datée |
| S9 | Décision sur S7 : opération oubliée de 5 000 retrouvée | DEP −5 000 (date de comptabilisation = jour ; date de l'événement = J) | — | ✅ Écart *Résolu sans écriture d'écart* |
| S10 | Annulation d'un approvisionnement de 50 000 alors que le solde vaut 30 000 | Refusée | — | ✅ RG-06 / RG-36 ; nécessite un approvisionnement préalable |

### 9.4 Incohérences détectées et résolutions

| # | Point | Risque | Résolution | Statut |
|---|---|---|---|---|
| C-01 | Remise partielle vs comptabilisation unique | Plusieurs remises = plusieurs écritures pour une opération | Une seule remise par opération ; le non-remis est libéré | ✅ D-20 |
| C-02 | Base de calcul de l'avance | Régularisation calculée sur 100 000 au lieu de 80 000 | **A = montant remis** | ✅ |
| C-03 | Encours : approuvé ou remis ? | Contournement du plafond par plusieurs demandes approuvées non remises | Encours inclut l'approuvé non remis | ⚠️ S-11 (Q-39) |
| C-04 | Éligibilité vérifiée une seule fois | Une avance devient échue entre l'approbation et la remise | Contrôle à la demande, à l'approbation **et à la remise** | ✅ |
| C-05 | Annulation d'une avance avec reliquat comptabilisé | Solde théorique majoré de R | Annulation préalable des RES/RBF liés | ⚠️ Q-35 |
| C-06 | Clôture provisoire et écarts répétés | Le même écart serait recompté chaque jour | Notion d'**écart reporté** | ⚠️ S-12 |
| C-07 | Régularisation d'un écart d'une journée provisoirement close | Rétro-datation, soldes d'ouverture modifiés en cascade | Écriture datée du jour de la décision, liée à l'écart | ⚠️ S-13 |
| C-08 | Ordre des clôtures définitives | J+1 définitif alors que J est en réserve | Ordre chronologique imposé | ⚠️ S-14 |
| C-09 | Dépendance circulaire M05 ↔ M17 | Couplage fort | M17 alimenté par événement ; M05 interroge M17 pour l'éligibilité | ✅ |
| C-10 | Retenue sur salaire externe | Avance jamais soldable dans le logiciel | Pas de régularisation externe ; l'avance reste ouverte (risque R-23 accepté) | ✅ D-21 |
| C-11 | Solde négatif « par défaut » (v0.2) vs « absolu » (v0.3) | Paramètre résiduel dangereux | Paramètre supprimé de M02 ; aucune dérogation dans M07 | ✅ |
| C-12 | Écart excédent et décision | Excédent conservé sans écriture | Même cycle que le manquant ; ECE après décision | ✅ |

**Conclusion** : avec les résolutions ci-dessus, les cinq modules respectent la règle d'or, la comptabilisation unique et l'interdiction absolue du solde négatif. En v0.4, tous ces points sont confirmés ou tranchés (§ 0.4).

---

## 10. Tableau récapitulatif des décisions

### 10.1 Décisions confirmées ✅

| # | Décision | Origine |
|---|---|---|
| D-00a | Une seule caisse interne ; ni POS, ni facturation, ni encaissement des ventes | Cahier des charges |
| D-00b | Toute opération comptabilisée impacte automatiquement le solde | Cahier des charges |
| D-00c | Aucune opération validée n'est supprimée ; annulation par écriture inverse avec motif et utilisateur | Cahier des charges |
| D-00d | Autorisation de sortie générée, imprimable, intégrée au journal, comptabilisée une seule fois | Cahier des charges |
| D-00e | Journal inaltérable, comptabilisation unique, écritures inverses | Validation v0.1 |
| D-01 | Approbation ≠ comptabilisation ; seule la remise/réception effective impacte le solde | v0.2 |
| D-02 | Restitution en caisse (entrée) ≠ remboursement de frais (sortie) | v0.2 |
| D-03 | Autorisation définitive ou avance à régulariser, comptabilisée une seule fois | v0.2 |
| D-04 | Solde négatif interdit | v0.2 |
| D-05 | Théorique ≠ physique ; écart enregistré, expliqué, validé avant régularisation | v0.2 |
| D-06 | Historique complet | v0.2 |
| D-07 | **Règle d'or** : journal = mouvements réels d'espèces uniquement | v0.3 |
| D-08 | Avance non régularisée : reste ouverte, litige possible, jamais convertie automatiquement ; retenue sur salaire externe | v0.3 (Q-23) |
| D-09 | Clôture provisoire avec réserve ; définitive bloquée tant que l'écart n'est pas traité | v0.3 (Q-24) |
| D-10 | Délai paramétrable, alertes, relances, plafond d'encours, blocage si avance échue sauf dérogation tracée | v0.3 (Q-25) |
| D-11 | Interdiction **absolue** du solde négatif | v0.3 (Q-28) |
| D-12 | Plafonds d'approbation configurables par profil et responsabilité | v0.3 (Q-05) |
| D-13 | Clôture quotidienne et clôtures périodiques | v0.3 (Q-07) |
| D-14 | Avances sur salaire hors périmètre initial | v0.3 (Q-32) |
| D-15 | Écart négatif ≠ dette du caissier ; constat, explication, investigation, décision hiérarchique | v0.3 (Q-30) |
| D-16 | Remise partielle : seul le montant remis est comptabilisé | v0.3 |
| D-17 | Annulation d'avance subordonnée à ses régularisations | v0.3 |
| D-18 | FCFA, montants entiers | v0.4 (Q-13) |
| D-19 | Pas de clôture quotidienne les jours sans mouvement | v0.4 (Q-37) |
| D-20 | Une seule remise par opération | v0.4 (Q-34) |
| D-21 | Pas de régularisation externe | v0.4 (Q-33) |
| A-01 à A-22 | Questions tranchées par l'architecte (§ 0.4) | v0.4 🔷 |

### 10.2 Propositions conservées (à confirmer)

| # | Proposition | Réf. | Nature |
|---|---|---|---|
| S-01 | Nul n'approuve sa propre opération, son écart ou sa dérogation | § 2.2 | ⚠️ |
| S-02 | L'autorisation **est** l'opération de sortie | § 3.4 | ⚠️ |
| S-03 | Correction = annulation + ressaisie | RG-34 | ⚠️ |
| S-06 | Catégorie de l'autorisation figée à la remise | RG-14 | ⚠️ |
| S-08 | Avances ouvertes et engagements ne bloquent pas la clôture | RG-52 | ⚠️ |
| S-09 | Application web, monolithe modulaire, React / NestJS / PostgreSQL | § 4 | ⚠️ |
| S-10 | Une seule remise par opération ; non-remis libéré | § 3.3 | ✅ confirmé (D-20) |
| S-11 | Encours = avances remises non soldées + approuvé non remis | § 3.6.4 | ⚠️ nouveau |
| S-12 | Écart reporté / écart nouveau | § 3.7.1 | ⚠️ nouveau |
| S-13 | Écritures issues d'un écart datées du jour de la décision | § 3.7.3 | ⚠️ nouveau |
| S-14 | Clôtures définitives dans l'ordre chronologique | § 3.8.3 | ⚠️ nouveau |
| S-15 | Clôture quotidienne sans écart directement définitive | § 3.8.3 | ⚠️ nouveau |
| P-01 | Avertissement de solde insuffisant à l'approbation | RG-09 | 🟡 |
| P-02 | Expiration des approbations non exécutées | RG-29 | 🟡 |
| P-03 | Motif obligatoire pour une remise partielle | RG-16 | 🟡 |
| P-04 | Signature du bénéficiaire sur le montant remis | RG-18 | 🟡 |
| P-05 | Dérogation : portée unique, durée limitée | § 3.9 | 🟡 |
| P-06 | Contrôle d'éligibilité à trois moments | RG-72 | 🟡 |
| P-07 | Décision d'écart par un niveau supérieur au constatant | RG-45 | 🟡 |
| P-08 | QR code de vérification, mention DUPLICATA | M05, RG-20 | 🟡 |
| P-09 | Chaînage par empreinte du journal | § 4.3 | 🟡 |
| P-10 | Numérotation sans trou | RG-57 | 🟡 |
| P-11 | Notifications par courriel, escalade | M15 | 🟡 |
| P-12 | Nomenclature « Restitution en caisse » / « Remboursement de frais » | § 3.5 | 🟡 |
| P-13 | Montants en FCFA entiers | RG-07 | 🟡 |
| P-14 | Architecture préparée au multi-caisse, sans l'exposer | § 1.5 | 🟡 |

### 10.3 Questions encore ouvertes

Voir § 11.

---

## 11. Questions encore ouvertes

> **v0.4** : toutes les questions ci-dessous sont résolues (D-18 à D-21) ou tranchées (A-01 à A-22), sauf **Q-12** et **Q-16**, non bloquantes. Les tableaux sont conservés pour l'historique.

### 11.1 Questions résolues en v0.3

Q-05 (D-12) · Q-07 (D-13) · Q-23 (D-08) · Q-24 (D-09) · Q-25 (D-10) · Q-28 (D-11) · Q-30 (D-15) · Q-32 (D-14) · Q-19 (D-16, sauf Q-34).

### 11.2 Questions prioritaires (nouvelles en v0.3)

| # | Question | Enjeu | Options |
|---|---|---|---|
| **Q-33** | **Fin d'une avance en litige** : si une retenue sur salaire ou un recouvrement externe a lieu, comment l'acter dans le logiciel ? | Sans réponse, une avance en litige ne pourrait jamais être soldée | (a) **Proposé** : « régularisation externe » documentée (pièce RH/paie), validée par un approbateur, **sans écriture de caisse** · (b) L'avance reste ouverte à vie · (c) Autre |
| **Q-34** | **Non-remis** : libéré définitivement (proposé), ou remises successives possibles jusqu'au montant approuvé ? | Comptabilisation unique et simplicité | (a) Une remise, non-remis libéré · (b) Remises multiples, chacune étant une écriture distincte |
| **Q-35** | **Annulation d'une avance** : « régularisations soldées » signifie-t-il qu'une avance **entièrement régularisée** reste annulable ? | Si oui avec reliquat comptabilisé, le solde serait faussé (§ 3.6.6) | (a) **Proposé** : restitutions et compléments liés annulés d'abord · (b) Autre lecture |
| **Q-36** | **Dérogations** : quels profils peuvent les approuver ? Le dépassement du plafond d'encours est-il aussi dérogeable ? | Habilitations | Profils à désigner · oui/non |
| **Q-37** | **Clôture quotidienne** : obligatoire aussi les jours sans mouvement (week-end, fériés) ? Délai maximal pour clôturer ? | Charge du caissier | Jours ouvrés seulement · tous les jours |
| **Q-38** | **Clôture périodique** : exige-t-elle un comptage propre, ou consolide-t-elle les clôtures quotidiennes ? Quelles périodicités (mensuelle, trimestrielle, annuelle) ? | Contenu du PV périodique | Consolidation (proposé) + comptage facultatif |
| **Q-39** | **Encours** : inclure les montants approuvés non encore remis (proposé) ? | Contournement du plafond | Oui · Non |
| **Q-40** | **Décisions possibles sur un écart** : la liste du § 3.7.3 vous convient-elle ? Qui peut ordonner une investigation et qui décide ? | Procédure D-15 | À compléter |
| **Q-41** | **Remise partielle d'une dépense justifiée** (facture de 100 000 payée 80 000) : autorisée ? Le solde de la facture est-il suivi ? | Paiements fractionnés | Interdite · Autorisée sans suivi · Autorisée avec suivi |

### 11.3 Autres questions ouvertes

| # | Question |
|---|---|
| Q-04 | Séparation des tâches applicable chez vous ? Le gérant peut-il saisir et approuver ? |
| Q-09 | Une seule caisse définitivement, ou évolution multi-caisse possible ? |
| Q-10 | Format de numérotation ; attribution à la soumission ou à la comptabilisation |
| Q-11 | Lien avec la comptabilité générale (ex. compte 571 « Caisse » du SYSCOHADA) |
| Q-12 | Hébergement : sur site ou cloud |
| Q-13 | FCFA **XOF** (UEMOA) ou **XAF** (CEMAC) ? Confirmez l'absence de décimales et les valeurs faciales à compter |
| Q-14 | Cadre légal (OHADA / SYSCOHADA ?) et durée de conservation des pièces |
| Q-15 | Passation de caisse lors d'un changement de caissier |
| Q-16 | Volumes et nombre d'utilisateurs |
| Q-17 | Langues ; mentions obligatoires sur les pièces imprimées |
| Q-18 | Numérisation obligatoire des justificatifs |
| Q-20 | Approvisionnement : double confirmation de réception sans approbation préalable ? |
| Q-21 | Nomenclature « Restitution en caisse » / « Remboursement de frais » validée ? |
| Q-22 | Une restitution non liée à une avance doit-elle référencer une opération antérieure ? |
| Q-26 | Complément d'avance (J > A) remboursé par la caisse ? |
| Q-27 | Régularisation d'avance en plusieurs dépôts ? |
| Q-29 | Seuil de tolérance pour les écarts minimes ? |
| Q-31 | Remboursement de frais : délai maximal entre la dépense et la demande ? |

> Voir § 0.4 pour les réponses.

---

## 12. Prochaine étape proposée

> **v0.4** : l'étape 2 est engagée, voir les documents `02` à `05`.

Contenu de l'étape 2 :

1. **Modèle de données conceptuel** (entités, relations, états), sans création de base.
2. **Cas d'utilisation détaillés** et diagrammes de séquence : remise partielle, avance (éligibilité, dérogation, régularisation, litige), écart (constat → décision), clôtures provisoire et définitive, annulation d'une avance.
3. **Matrice des permissions** par profil, avec les plafonds.
4. **Spécifications des documents imprimés** : autorisation, reçu de restitution, PV d'écart, PV de clôture provisoire et définitive.
5. **Catalogue des rapports.**

> **Aucun développement ni aucune création de base de données ne seront engagés avant votre validation.**
