# 02 — Modèle conceptuel des données

| Élément | Valeur |
|---|---|
| Version | 0.1 — Étape 2 |
| Référence | `01-architecture-initiale.md` v0.4 |
| Statut | **Proposition à valider** |
| Nature | Modèle **conceptuel** : entités, attributs essentiels, relations, contraintes. Ce n'est **ni** un schéma de base de données **ni** du code. |

> **Note** : ce modèle conceptuel est détaillé et précisé par le **document 06 (modèle logique)**, qui fait référence pour le développement. Les ajustements AJ-01 à AJ-12 du doc 06 § 2 priment sur ce document.

---

## 1. Principes de modélisation

| # | Principe | Effet sur le modèle |
|---|---|---|
| MC-01 | **Règle d'or** : seules les espèces réellement remises ou reçues produisent une `ÉcritureJournal` | Toutes les autres entités sont **administratives** et n'agissent jamais directement sur le solde |
| MC-02 | Les **soldes sont dérivés**, jamais saisis | Le solde de caisse, le solde d'une avance et l'encours d'un bénéficiaire sont **calculés**. Ils peuvent être figés dans une clôture, sans jamais devenir la source de vérité |
| MC-03 | Le journal, l'historique, les décisions et les comptages sont **en ajout seul** | Ces entités n'ont pas d'état modifiable |
| MC-04 | Une `Opération` porte un **cycle de vie** ; une `ÉcritureJournal` n'en a pas | On sépare l'intention (l'opération) de l'effet (l'écriture) |
| MC-05 | Toute entité porte un **identifiant de caisse** | Préparation au multi-caisse (A-08) |
| MC-06 | Montants en **FCFA entiers** | D-18 |
| MC-07 | Deux dates distinctes : **date de l'événement** et **date de comptabilisation** | S-13 ; aucune antidatation |

---

## 2. Vue d'ensemble

```mermaid
erDiagram
  CAISSE ||--o{ JOURNEE_CAISSE : "est découpée en"
  CAISSE ||--o{ OPERATION : "reçoit"
  CAISSE ||--o{ ECRITURE_JOURNAL : "tient"
  TIERS ||--o{ OPERATION : "bénéficiaire / provenance"
  CATEGORIE_DEPENSE ||--o{ OPERATION : "impute"
  UTILISATEUR ||--o{ OPERATION : "crée"
  OPERATION ||--o| ECRITURE_JOURNAL : "comptabilisée par (0..1)"
  OPERATION ||--o{ DECISION : "fait l'objet de"
  OPERATION ||--o| AVANCE : "ouvre (si catégorie avance)"
  AVANCE ||--o{ DEPOT_REGULARISATION : "est régularisée par"
  DEPOT_REGULARISATION ||--o{ LIGNE_JUSTIFICATIF : "contient"
  DEPOT_REGULARISATION |o--o| OPERATION : "génère restitution / complément"
  OPERATION ||--o| DEMANDE_ANNULATION : "peut faire l'objet de"
  DEMANDE_ANNULATION ||--o| ECRITURE_JOURNAL : "produit (ANN)"
  DEROGATION }o--|| OPERATION : "porte sur"
  COMPTAGE ||--|{ LIGNE_COMPTAGE : "détaille"
  COMPTAGE ||--o| ECART : "révèle"
  ECART ||--o| INVESTIGATION : "peut donner lieu à"
  ECART ||--o{ DECISION : "est décidé par"
  ECART |o--o| ECRITURE_JOURNAL : "régularisé par (ECM/ECE)"
  CLOTURE }o--|| COMPTAGE : "s'appuie sur"
  CLOTURE ||--o{ JOURNEE_CAISSE : "couvre"
  PASSATION ||--|| COMPTAGE : "s'appuie sur"
  DOCUMENT ||--o{ RATTACHEMENT_DOCUMENT : "est rattaché via"
  EVENEMENT_HISTORIQUE }o--|| UTILISATEUR : "réalisé par"
```

---

## 3. Domaines et entités

### 3.1 Sécurité et organisation (M01, M02)

| Entité | Attributs essentiels | Remarques |
|---|---|---|
| **Entreprise** | Raison sociale, sigle, adresse, identifiants légaux, logo, mentions des pièces | Unique |
| **Caisse** | Code, libellé, devise (FCFA), responsable, date d'ouverture, statut | Une seule caisse exposée (A-08) |
| **Utilisateur** | Identifiant, nom, fonction, courriel, statut (actif/désactivé), MFA activée, dernière connexion | Jamais supprimé (RG-56) |
| **Profil** | Code (CAI, DEM, N1, N2, N3, CTL, CPT, ADM), libellé, niveau hiérarchique | Voir doc 04 |
| **AffectationProfil** | Utilisateur, profil, caisse, date de début, date de fin | Historisée |
| **Délégation** | Délégant, délégataire, profil délégué, période, motif | Absence d'un approbateur |
| **PlafondApprobation** | Profil, type d'opération, montant maximal | Matrice D-12 |
| **Paramètre** | Code, valeur, date d'effet, auteur | Délais, seuils, plafonds d'encours par défaut ; historisé |

### 3.2 Référentiels (M02)

| Entité | Attributs essentiels | Remarques |
|---|---|---|
| **Tiers** | Type (salarié, fournisseur, autre), nom, matricule ou identifiant, service, contact, statut, **plafond d'encours spécifique** (facultatif) | Bénéficiaires et provenances (A-22) |
| **CatégorieDépense** | Code, libellé, compte comptable (SYSCOHADA), statut | Imputation, export (A-10) |
| **ValeurFaciale** | Type (billet/pièce), valeur en FCFA, ordre, active | Billetage paramétrable (D-18) |
| **SéquenceNumérotation** | Type de pièce, exercice, dernier numéro | Sans trou (A-09) |
| **Exercice** | Année, statut | Numérotation, archivage |

### 3.3 Opérations (M03 à M06)

**Opération** : entité unique, dont le comportement dépend du type.

| Attribut | Description |
|---|---|
| Référence provisoire | Attribuée dès le brouillon |
| Numéro définitif | `TYPE-AAAA-NNNNNN`, attribué à la soumission (A-09) |
| Type | APP, DEP, AUT, RES, RBF |
| Catégorie d'autorisation | DÉFINITIVE / AVANCE (si type AUT) ; figée à la remise |
| Statut | Brouillon, Soumise, Approuvée, Rejetée, Abandonnée, Expirée, Comptabilisée, Annulée |
| Tiers | Bénéficiaire (sortie) ou provenance (entrée) |
| Catégorie de dépense | Pour les sorties à imputer |
| Libellé / motif | Obligatoire |
| Montant demandé | Saisi par l'auteur |
| Montant approuvé | Fixé par la décision d'approbation (≤ plafond du profil) |
| Montant remis / reçu | Fixé à l'exécution ; ≤ approuvé (D-16) ; = approuvé pour DEP (A-06) |
| Motif de remise partielle | Obligatoire si remis < approuvé |
| Date de l'événement | Date réelle du fait générateur |
| Échéance de régularisation | Pour une avance |
| Avance liée | Pour une restitution de reliquat ou un complément |
| Opération de référence | Pour une restitution non liée à une avance (facultatif, A-17) |
| Auteur, date de création | — |
| Dérogation utilisée | Si l'éligibilité a été obtenue par dérogation |

**Grandeurs dérivées** : engagement (= montant approuvé tant que le statut est *Approuvée*), montant libéré (= approuvé − remis).

### 3.4 Avances (M17)

| Entité | Attributs essentiels | Remarques |
|---|---|---|
| **Avance** | Opération d'origine (AUT/AVANCE), bénéficiaire, **montant avancé A** (= montant remis), date de remise, échéance, statut (Remise, En régularisation, À valider, Régularisée, Échue, En litige, Annulée), date et motif de mise en litige | Créée à la comptabilisation de la remise |
| **DépôtRégularisation** | Avance, n° d'ordre, date, déposant, nature (justificatifs / reliquat / complément / mixte), statut (Déposé, Accepté, Refusé), motif de refus | Plusieurs dépôts possibles (A-19) |
| **LigneJustificatif** | Dépôt, document, fournisseur, n° de pièce, date, montant, catégorie de dépense, statut (Accepté / Refusé / Détaché) | **N'écrit jamais au journal** |
| **NoteAvance** | Avance, auteur, date, texte | Ex. mention d'une retenue sur salaire externe (D-21) |
| **Relance** | Avance, type (préventive, échéance, relance n, escalade), date, destinataires | Générée automatiquement |

**Grandeurs dérivées** :

- J = somme des lignes de justificatifs **acceptées** ;
- R = somme des restitutions liées **comptabilisées et non annulées** ;
- C = somme des compléments liés **comptabilisés et non annulés** ;
- **Solde de l'avance = A − J − R + C** ;
- **Encours d'un bénéficiaire** = soldes de ses avances ouvertes + montants approuvés non remis de ses demandes d'avance (A-03).

### 3.5 Décisions et dérogations (M07)

| Entité | Attributs essentiels | Remarques |
|---|---|---|
| **Décision** | Objet visé (opération, dépôt, annulation, écart, dérogation, clôture), type (approbation, rejet, renvoi, retrait, validation, refus, décision d'écart), décideur, profil et niveau au moment de la décision, montant, commentaire ou motif, horodatage, délégation utilisée | En ajout seul ; un objet peut avoir plusieurs décisions successives |
| **Dérogation** | Type (avance malgré une avance échue, dépassement du plafond d'encours), bénéficiaire, opération ciblée (unique), motif, demandeur, approbateur, date de fin de validité, statut (Demandée, Accordée, Refusée, Consommée, Expirée) | Jamais pour le solde négatif (D-11) |

### 3.6 Annulations (M09)

| Entité | Attributs essentiels | Remarques |
|---|---|---|
| **DemandeAnnulation** | Opération d'origine, motif, demandeur, statut (Demandée, Validée, Refusée), écriture inverse produite | Une seule annulation validée par opération (RG-33) |

### 3.7 Journal (M08)

**ÉcritureJournal** : en ajout seul, la seule entité qui porte des mouvements d'espèces.

| Attribut | Description |
|---|---|
| N° d'écriture | Séquentiel, sans trou, par caisse |
| Type | OUV, APP, DEP, SOD, AVA, RES, RBF, ECM, ECE, ANN |
| Sens | + / − |
| Montant | FCFA entier, > 0 |
| Solde avant / solde après | Le solde après doit être ≥ 0 (D-11) |
| Date de comptabilisation | Jour ouvert ; jamais une journée clôturée |
| Date de l'événement | Informative |
| Horodatage serveur | — |
| Origine | Opération **ou** demande d'annulation **ou** écart |
| Écriture annulée | Pour une écriture ANN |
| Utilisateur | Caissier ou valideur ayant déclenché l'écriture |
| Bénéficiaire / signataire | Personne ayant reçu ou remis les espèces |
| Empreinte, empreinte précédente | Chaînage d'intégrité |

### 3.8 Comptages, écarts et clôtures (M10)

| Entité | Attributs essentiels | Remarques |
|---|---|---|
| **JournéeCaisse** | Caisse, date, statut (Ouverte, Close provisoire, Close définitive), avec mouvement (oui/non) | Une journée sans mouvement n'exige pas de clôture (D-19) |
| **Comptage** | Caisse, horodatage, compteur, témoin, contexte (clôture quotidienne, clôture périodique, passation, inopiné), **solde théorique figé**, **total physique** | En ajout seul |
| **LigneComptage** | Comptage, valeur faciale, quantité, sous-total | — |
| **Écart** | Comptage, écart brut, **écart reporté**, **écart nouveau**, sens (manquant/excédent), statut (Constaté, Expliqué, En investigation, Décision proposée, Décidé, Régularisé, Résolu sans écriture), explication du caissier | Il n'existe un écart que si l'écart nouveau ≠ 0 |
| **Investigation** | Écart, investigateur, ordonnée par, dates, constats, conclusions | — |
| **DécisionÉcart** *(spécialisation de Décision)* | Écart, nature (perte de caisse, excédent constaté, opération oubliée, opération erronée, responsabilité d'une personne), montant à régulariser, opérations correctives liées | La décision seule n'écrit rien ; son exécution produit ECM/ECE ou une opération normale |
| **Clôture** | Type (quotidienne, périodique, passation), niveau (provisoire, définitive), période (du… au…), journées couvertes, solde d'ouverture, total des entrées, total des sorties, solde théorique, comptage, écart, réserves, engagements, avances ouvertes, PV généré, préparée par, validée par | Totaux figés au moment de la clôture |
| **Passation** | Caissier sortant, caissier entrant, comptage contradictoire, réserves, PV | A-12 |

### 3.9 Documents et historique (M11, M14)

| Entité | Attributs essentiels | Remarques |
|---|---|---|
| **Document** | Nom, type, taille, **empreinte SHA-256**, emplacement de stockage, importé par, date | Contenu immuable |
| **RattachementDocument** | Document, objet (opération, dépôt, écart, clôture…), rôle (justificatif, pièce de provenance, autorisation générée, reçu, PV), statut (Actif, Détaché), motif de détachement | Le détachement est tracé ; rien n'est supprimé |
| **Impression** | Document généré, objet, original/duplicata, n° de duplicata, utilisateur, horodatage | RG-20 |
| **ÉvénementHistorique** | Type d'objet, identifiant, type d'événement, utilisateur, profil, horodatage, valeurs avant/après, commentaire, adresse d'origine | En ajout seul ; alimente la « ligne de vie » |
| **Connexion** | Utilisateur, horodatage, résultat, origine | Sécurité |

---

## 4. Contraintes et invariants conceptuels

| # | Invariant | Référence |
|---|---|---|
| INV-01 | Une opération a **au plus une** écriture de comptabilisation | RG-03 |
| INV-02 | Une écriture ANN a exactement une écriture d'origine, qui n'est pas elle-même une ANN | RG-33 |
| INV-03 | Pour toute écriture : solde après ≥ 0 | D-11 |
| INV-04 | Montant de l'écriture = montant remis ou reçu de l'opération | D-16 |
| INV-05 | 0 < montant remis ≤ montant approuvé ; égalité pour DEP | D-16, A-06 |
| INV-06 | Montant approuvé ≤ plafond du profil du décideur, pour le type d'opération | D-12 |
| INV-07 | Le décideur ≠ l'auteur (opération), le constatant (écart) ou le demandeur (dérogation, annulation) | S-01 |
| INV-08 | La date de comptabilisation correspond à une journée **ouverte** | RG-21 |
| INV-09 | Une avance a A = montant remis de son opération d'origine | C-02 |
| INV-10 | Une restitution liée a un montant ≤ solde de l'avance au moment de la réception | RG-62 |
| INV-11 | Une avance ne peut être annulée que si R = 0, C = 0, aucun justificatif actif et aucun dépôt en attente | A-01 |
| INV-12 | Une nouvelle avance n'est remise que si le bénéficiaire n'a aucune avance Échue/En litige **et** que l'encours après remise ≤ plafond, **ou** si une dérogation valide, non consommée, couvre exactement cette opération | D-10 |
| INV-13 | Une dérogation est consommée par une seule opération | § 3.9 doc 01 |
| INV-14 | Une clôture définitive de la journée J exige : J−1 (dernière journée avec mouvement) définitive, aucun écart non traité sur J | S-14, D-09 |
| INV-15 | Écart nouveau = (total physique − solde théorique) − écart reporté | S-12 |
| INV-16 | Les numéros (pièces, écritures) sont continus, sans trou | A-09 |
| INV-17 | Un document ne peut être activement rattaché comme justificatif qu'à un seul objet ; une réutilisation (même empreinte) déclenche une alerte | R-07 |
| INV-18 | Les entités du journal, de l'historique, des décisions, des comptages et des documents ne sont jamais modifiées ni supprimées | MC-03 |

---

## 5. Correspondance entités ↔ modules

| Module | Entités possédées | Entités lues |
|---|---|---|
| M01 | Utilisateur, Profil, AffectationProfil, Délégation, Connexion | — |
| M02 | Entreprise, Caisse, Tiers, CatégorieDépense, ValeurFaciale, PlafondApprobation, Paramètre, SéquenceNumérotation, Exercice | — |
| M03–M06 | Opération (selon le type) | Tiers, Catégorie, Plafond |
| M07 | Décision, Dérogation | Opération, Écart, Profil, Plafond |
| M08 | ÉcritureJournal, JournéeCaisse (statut ouvert) | Opération, DemandeAnnulation, Écart |
| M09 | DemandeAnnulation | Opération, Avance |
| M10 | Comptage, LigneComptage, Écart, Investigation, Clôture, Passation | ÉcritureJournal, Avance, Opération |
| M11 | Document, RattachementDocument, Impression | — |
| M14 | ÉvénementHistorique | Toutes |
| M17 | Avance, DépôtRégularisation, LigneJustificatif, NoteAvance, Relance | Opération, ÉcritureJournal, Dérogation |

---

## 6. Points à valider

| # | Point | Proposition |
|---|---|---|
| V-02-01 | Une entité **Opération** unique pour tous les types, plutôt qu'une entité par type | Simplifie le journal, l'historique et les rapports |
| V-02-02 | Un **témoin** obligatoire lors des comptages de clôture | Facultatif pour la clôture quotidienne, obligatoire pour la passation et la clôture périodique |
| V-02-03 | Plafond d'encours : valeur par défaut globale, surchargeable par tiers | Oui |
| V-02-04 | Conservation de l'adresse d'origine (IP) dans l'historique | Oui (sécurité), sous réserve de la réglementation sur les données personnelles |
