# 06 — Modèle de données logique

| Élément | Valeur |
|---|---|
| Version | 0.1 — Phase de conception détaillée |
| Références | `01-architecture-initiale.md` v0.4 (décisions D-01 à D-21, A-01 à A-22) · `02-modele-conceptuel-donnees.md` · `03-cas-utilisation.md` |
| Statut | **Proposition à valider** |
| Nature | Modèle **logique** : tables, colonnes, types logiques, clés, relations, contraintes et règles d'intégrité. **Aucun script de base de données n'est produit à ce stade.** |
| Remplace | Ce document est la référence pour le développement ; le document 02 reste la vue conceptuelle |

---

## Sommaire

1. [Conventions](#1-conventions)
2. [Ajustements de conception par rapport aux documents 01 à 05](#2-ajustements-de-conception-par-rapport-aux-documents-01-à-05)
3. [Inventaire des tables](#3-inventaire-des-tables)
4. [Domaine A — Organisation et sécurité](#4-domaine-a--organisation-et-sécurité)
5. [Domaine B — Référentiels](#5-domaine-b--référentiels)
6. [Domaine C — Opérations, décisions, dérogations, annulations](#6-domaine-c--opérations-décisions-dérogations-annulations)
7. [Domaine D — Avances et régularisations](#7-domaine-d--avances-et-régularisations)
8. [Domaine E — Journal de caisse](#8-domaine-e--journal-de-caisse)
9. [Domaine F — Comptages, écarts, clôtures, passations](#9-domaine-f--comptages-écarts-clôtures-passations)
10. [Domaine G — Documents et impressions](#10-domaine-g--documents-et-impressions)
11. [Domaine H — Historique et notifications](#11-domaine-h--historique-et-notifications)
12. [Relations et cardinalités](#12-relations-et-cardinalités)
13. [Diagrammes entité-association](#13-diagrammes-entité-association)
14. [Grandeurs dérivées (vues)](#14-grandeurs-dérivées-vues)
15. [Règles d'intégrité transverses](#15-règles-dintégrité-transverses)
16. [Points à valider](#16-points-à-valider)

---

## 1. Conventions

### 1.1 Types logiques

| Type | Signification |
|---|---|
| `UUID` | Identifiant technique (UUID v7, ordonné dans le temps) |
| `ENTIER` | Entier signé 64 bits |
| `MONTANT` | Entier FCFA ≥ 0 sur 64 bits, **sans décimales** (D-18). Jamais de nombre à virgule flottante |
| `TEXTE(n)` | Chaîne de caractères, n = longueur maximale indicative |
| `DATE` | Date calendaire, dans le fuseau de l'entreprise |
| `HORODATAGE` | Instant en UTC, fourni **par le serveur** |
| `BOOLÉEN` | Vrai / faux |
| `ÉNUM(...)` | Liste fermée de valeurs |
| `JSON` | Document structuré (historique uniquement) |
| `EMPREINTE` | Condensat SHA-256 (64 caractères hexadécimaux) |

### 1.2 Conventions de nommage et colonnes communes

- Tables et colonnes en `snake_case`, en français, sans accents.
- Clé primaire : `id UUID`, sauf mention contraire (clés composées des tables d'association).
- Clés étrangères : `<table>_id`.
- **Tables modifiables** : `cree_le`, `cree_par`, `modifie_le`, `modifie_par`, `version ENTIER` (verrouillage optimiste : toute mise à jour doit fournir la version lue).
- **Tables en ajout seul** (marquées 🔒) : `cree_le`, `cree_par` uniquement ; aucune modification ni suppression, garanti par des déclencheurs et par les droits du compte applicatif.
- **Aucune suppression physique** n'est prévue dans les tables métier : les objets sont désactivés, abandonnés, rejetés ou annulés.
- Chaque table métier porte `caisse_id` (préparation multi-caisse, A-08).

### 1.3 Marqueurs

| Marqueur | Sens |
|---|---|
| PK | Clé primaire |
| FK | Clé étrangère |
| UQ | Unicité |
| UQ◐ | Unicité **partielle** (sous condition, précisée) |
| CK | Contrainte de vérification |
| 🔒 | Table en ajout seul |
| ⚙ | Colonne écrite **uniquement** par le moteur de comptabilisation M08 |

---

## 2. Ajustements de conception par rapport aux documents 01 à 05

La modélisation détaillée a fait apparaître des points à préciser. Ils sont **conformes aux décisions validées**, mais je les signale car ils modifient légèrement des propositions antérieures.

| # | Ajustement | Raison | Ancienne formulation |
|---|---|---|---|
| ⚠️ AJ-01 | Le **statut stocké** d'une avance est réduit à `OUVERTE`, `A_VALIDER`, `REGULARISEE`, `EN_LITIGE`, `ANNULEE`. « Échue » et « en régularisation » deviennent des **états dérivés** (échéance dépassée ; au moins un dépôt) | Une avance peut être échue *et* en cours de régularisation ; deux états stockés exclusifs créaient des allers-retours artificiels | Doc 01 § 3.6.2 (états *Échue* et *En régularisation*) |
| ⚠️ AJ-02 | Une **demande d'annulation cible une écriture** (et non une opération). Elle couvre ainsi les opérations, les écritures d'écart (ECM/ECE) et l'ouverture (OUV), ces deux dernières sur validation N3 uniquement | Un seul mécanisme de contre-passation | Doc 02 : `DemandeAnnulation → Opération` |
| ⚠️ AJ-03 | Table **`etat_caisse`** (1 ligne par caisse) : solde courant, dernier numéro d'écriture, dernière empreinte. C'est le **point de verrouillage** de M08. C'est un **cache** contrôlé quotidiennement ; le journal reste la seule source de vérité | Sérialiser les écritures et contrôler le solde ≥ 0 sans additionner tout le journal à chaque remise | Doc 01 § 4.4 « verrou sur la caisse » |
| ⚠️ AJ-04 | Table **`demande_comptabilisation`** avec **clé d'idempotence** unique | Barrière contre la double comptabilisation (double clic, nouvelle tentative réseau) | Doc 01 § 4.4 « clés d'idempotence » |
| ⚠️ AJ-05 | L'**avance est créée dans la même transaction** que l'écriture AVA, et non par un événement asynchrone | Il ne peut jamais exister de remise d'avance sans avance (ni l'inverse) | Doc 01 § 8 « M17 alimenté par événement » |
| ⚠️ AJ-06 | **Approvisionnement** : la confirmation par un approbateur vaut **approbation** ; la **réception** reste faite par le caissier (« Fonds reçus »), qui déclenche la comptabilisation | Cohérence avec PR-04 (seul le caissier déclenche un mouvement) | A-15 : « comptabilisation à la confirmation » |
| ⚠️ AJ-07 | Table **`ecart_correction`** : opérations ou annulations correctives rattachées à un écart. Montant à régulariser = écart − impact des corrections | Un écart peut être expliqué en partie par une opération oubliée et en partie par une perte | Doc 01 § 3.7.2 (« Résolu sans écriture » ou « Régularisé », exclusifs) |
| ⚠️ AJ-08 | Une fois la journée J clôturée (même provisoirement), **plus aucune écriture n'est possible le jour J** ; les mouvements suivants attendent J+1 | Le comptage figé doit rester exact | Implicite (RG-21) — **à confirmer, Q-42** |
| ⚠️ AJ-09 | **Restitution en caisse** : aucune approbation ; numéro attribué à la comptabilisation | Une restitution est un constat de réception, sans risque de sortie | Doc 01 § 3.5 |
| ⚠️ AJ-10 | Une opération peut porter **au plus une dérogation par type** (avance échue, plafond d'encours), donc jusqu'à deux | Les deux blocages peuvent se cumuler | Doc 02 (une dérogation par opération) |
| ⚠️ AJ-11 | **Remise partielle** limitée aux autorisations (définitive ou avance) et aux remboursements de frais. Approvisionnement et dépense justifiée : montant exécuté = montant approuvé | D-16, A-06 ; un approvisionnement reçu partiellement est rejeté puis ressaisi | Doc 01 § 3.3 |
| ⚠️ AJ-12 | Les **écritures** sont numérotées de façon continue **par caisse**, sans remise à zéro annuelle ; les **pièces** sont numérotées par type et par exercice (A-09) | Le contrôle de continuité du journal ne doit jamais être interrompu | — |

---

## 3. Inventaire des tables

| Domaine | Tables | Module |
|---|---|---|
| **A — Organisation et sécurité** | `entreprise`, `caisse`, `etat_caisse`, `utilisateur`, `profil`, `permission`, `profil_permission`, `affectation_profil`, `delegation`, `plafond_approbation`, `parametre`, `parametre_valeur`, `journal_connexion` 🔒 | M01, M02, M08 |
| **B — Référentiels** | `tiers`, `categorie_depense`, `valeur_faciale`, `exercice`, `sequence_numerotation` | M02 |
| **C — Opérations** | `operation`, `decision` 🔒, `derogation`, `demande_annulation` | M03–M07, M09 |
| **D — Avances** | `avance`, `depot_regularisation`, `ligne_justificatif`, `note_avance` 🔒, `relance` 🔒 | M17 |
| **E — Journal** | `ecriture_journal` 🔒, `demande_comptabilisation` 🔒, `journee_caisse` | M08 |
| **F — Contrôle** | `comptage` 🔒, `ligne_comptage` 🔒, `ecart`, `ecart_correction`, `investigation`, `cloture`, `cloture_journee`, `passation` | M10 |
| **G — Documents** | `document` 🔒, `rattachement_document`, `impression` 🔒 | M11 |
| **H — Historique** | `evenement_historique` 🔒, `notification` | M14, M15 |

**Total : 41 tables**, dont 12 en ajout seul.

---

## 4. Domaine A — Organisation et sécurité

### A1 `entreprise`

**Rôle** : identité de l'entreprise, reprise sur toutes les pièces imprimées.
**Identifiant** : `id`.

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| raison_sociale | TEXTE(200) | ✔ | |
| sigle | TEXTE(30) | | |
| adresse | TEXTE(300) | ✔ | |
| identifiant_fiscal | TEXTE(50) | | |
| registre_commerce | TEXTE(50) | | |
| telephone, courriel | TEXTE | | |
| logo_document_id | UUID | | FK → `document` |
| mentions_pieces | TEXTE(1000) | | Mentions de bas de page |

**Contraintes** : une seule ligne (CK singleton).

### A2 `caisse`

**Rôle** : la caisse physique gérée. Une seule exposée (A-08).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| entreprise_id | UUID | ✔ | FK → `entreprise` |
| code | TEXTE(20) | ✔ | UQ |
| libelle | TEXTE(100) | ✔ | |
| devise | ÉNUM(XOF, XAF) | ✔ | FCFA (D-18) ; non modifiable après la première écriture |
| date_ouverture | DATE | ✔ | |
| statut | ÉNUM(ACTIVE, SUSPENDUE, FERMEE) | ✔ | Aucune écriture si ≠ ACTIVE |
| seuil_bas | MONTANT | | Alerte de besoin d'approvisionnement |

### A3 `etat_caisse` ⚙

**Rôle** : point de sérialisation des écritures et cache du solde (AJ-03).
**Identifiant** : `caisse_id` (PK et FK, relation 1-1 avec `caisse`).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| caisse_id | UUID | ✔ | PK, FK → `caisse` |
| solde_courant | MONTANT | ✔ | **CK ≥ 0** ⚙ |
| dernier_numero_ecriture | ENTIER | ✔ | 0 à l'origine ⚙ |
| derniere_ecriture_id | UUID | | FK → `ecriture_journal` ⚙ |
| derniere_empreinte | EMPREINTE | ✔ | Valeur initiale conventionnelle (64 zéros) ⚙ |
| mis_a_jour_le | HORODATAGE | ✔ | ⚙ |

**Intégrité** :
- Modifiable **uniquement** par le rôle de base de données de M08, dans la transaction qui insère l'écriture.
- Contrôle quotidien : `solde_courant` = Σ(entrées) − Σ(sorties) du journal ; `dernier_numero_ecriture` = max(numéro) = nombre d'écritures. Tout écart déclenche une **alerte d'intégrité** et suspend les remises.

### A4 `utilisateur`

**Rôle** : personne qui se connecte au logiciel. Jamais supprimée (RG-56).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| identifiant | TEXTE(50) | ✔ | UQ |
| nom, prenoms | TEXTE(100) | ✔ | |
| fonction, service | TEXTE(100) | | `service` sert au périmètre N1 |
| courriel | TEXTE(150) | ✔ | UQ |
| hash_mot_de_passe | TEXTE | | Argon2 ; vide si l'utilisateur passe par le SSO |
| sso_sujet | TEXTE(200) | | UQ◐ (si renseigné) |
| mfa_active | BOOLÉEN | ✔ | Obligatoire pour les profils financiers (🟡) |
| secret_mfa | TEXTE | | Chiffré |
| statut | ÉNUM(ACTIF, SUSPENDU, DESACTIVE) | ✔ | |
| tentatives_echouees | ENTIER | ✔ | Verrouillage après N échecs |
| verrouille_jusqu_a | HORODATAGE | | |
| tiers_id | UUID | | FK → `tiers` (0..1) : lien vers la fiche bénéficiaire du salarié |

**Contraintes** : CK : `hash_mot_de_passe` ou `sso_sujet` renseigné.

### A5 `profil`

**Rôle** : ensemble de droits correspondant à une responsabilité (doc 04).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| code | ÉNUM(CAI, CAS, DEM, N1, N2, N3, CTL, CPT, ADM) | ✔ | UQ |
| libelle | TEXTE(100) | ✔ | |
| niveau_hierarchique | ENTIER | | 1, 2 ou 3 pour N1, N2, N3 ; vide sinon |
| est_financier | BOOLÉEN | ✔ | Vrai pour CAI, CAS, N1, N2, N3 |

### A6 `permission`

**Rôle** : droit élémentaire (`OBJET.ACTION`, ex. `OPERATION.SOUMETTRE`). Liste fermée, livrée avec le logiciel (doc 04 § 3).

| Colonne | Type | Oblig. | Description |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| code | TEXTE(80) | ✔ | UQ |
| objet | TEXTE(40) | ✔ | |
| action | TEXTE(40) | ✔ | |
| description | TEXTE(300) | ✔ | |

### A7 `profil_permission` (association N-N)

| Colonne | Type | Oblig. | Description |
|---|---|:-:|---|
| profil_id | UUID | ✔ | PK, FK → `profil` |
| permission_id | UUID | ✔ | PK, FK → `permission` |

**Contrainte** : aucune permission financière (exécution, approbation, décision) n'est accordable au profil ADM (CK applicatif + contrôle au chargement).

### A8 `affectation_profil` (association N-N porteuse d'attributs)

**Rôle** : attribution d'un profil à un utilisateur, sur une caisse, pour une période.

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| utilisateur_id | UUID | ✔ | FK → `utilisateur` |
| profil_id | UUID | ✔ | FK → `profil` |
| caisse_id | UUID | ✔ | FK → `caisse` |
| perimetre_service | TEXTE(100) | | Pour N1 (V-04-03) |
| date_debut | DATE | ✔ | |
| date_fin | DATE | | CK `date_fin ≥ date_debut` |
| motif | TEXTE(300) | ✔ | |

**Intégrité** :
- Pas de chevauchement de périodes pour un même (utilisateur, profil, caisse).
- **Incompatibilités (PR-05)** : sur des périodes qui se chevauchent, un même utilisateur ne peut pas être `CAI`/`CAS` **et** `N1`/`N2`/`N3` ; `ADM` ne se cumule avec aucun profil financier.
- **CAS** : actif seulement si une affectation CAS couvre la date du jour.

### A9 `delegation`

**Rôle** : transfert temporaire des droits d'approbation d'un approbateur absent (PR-06).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| delegant_id, delegataire_id | UUID | ✔ | FK → `utilisateur` ; CK délégant ≠ délégataire |
| profil_id | UUID | ✔ | FK → `profil` (N1, N2 ou N3) |
| date_debut, date_fin | DATE | ✔ | CK fin ≥ début |
| motif | TEXTE(300) | ✔ | |
| statut | ÉNUM(ACTIVE, REVOQUEE, EXPIREE) | ✔ | |

**Intégrité** : le délégataire ne doit pas détenir de profil incompatible (CAI/CAS) sur la période ; une délégation ne permet pas d'approuver ce que le délégataire a lui-même créé.

### A10 `plafond_approbation`

**Rôle** : montant maximal qu'un profil peut approuver ou valider, par type d'objet (D-12).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| profil_id | UUID | ✔ | FK → `profil` (N1, N2, N3) |
| type_objet | ÉNUM(APP, DEP, SOD, AVA, RBF, ANNULATION, ECART, DEROGATION) | ✔ | |
| montant_max | MONTANT | | Vide = illimité |
| date_effet | DATE | ✔ | |
| date_fin | DATE | | |

**Intégrité** : UQ◐ (caisse, profil, type_objet) sur les périodes actives ; plafond N1 ≤ N2 ≤ N3 pour un même type (contrôle applicatif) ; modification historisée et notifiée à N3 (V-04-02).

### A11 `parametre` et `parametre_valeur`

**Rôle** : paramètres fonctionnels **datés**. On n'écrase jamais une valeur : on en ajoute une nouvelle avec sa date d'effet.

`parametre` : `code` (PK, TEXTE(60)), `libelle`, `type_valeur` ÉNUM(ENTIER, MONTANT, BOOLÉEN, TEXTE), `unite`, `description`.

`parametre_valeur` : `id` PK, `parametre_code` FK, `caisse_id` FK, `valeur` TEXTE, `date_effet` HORODATAGE, `motif`, `cree_par`. UQ (parametre_code, caisse_id, date_effet). Valeur applicable = celle dont la date d'effet est la plus récente sans dépasser l'instant courant.

| Code | Type | Exemple | Référence |
|---|---|---|---|
| DELAI_REGULARISATION_JOURS | ENTIER | 15 | D-10 |
| ALERTE_PREVENTIVE_JOURS | ENTIER | 3 | D-10 |
| FREQUENCE_RELANCE_JOURS | ENTIER | 3 | D-10 |
| ESCALADE_APRES_RELANCES | ENTIER | 2 | D-10 |
| PLAFOND_ENCOURS_DEFAUT | MONTANT | 200 000 | D-10 |
| EXPIRATION_APPROBATION_JOURS | ENTIER | 7 | RG-29 |
| DELAI_MAX_RBF_JOURS | ENTIER | 30 | A-21 |
| SEUIL_TOLERANCE_ECART | MONTANT | 0 | A-20 |
| SEUIL_DECISION_ECART_N3 | MONTANT | 25 000 | A-05 |
| VALIDITE_DEROGATION_JOURS | ENTIER | 3 | § 3.9 doc 01 |
| ALERTE_CLOTURE_PROVISOIRE_JOURS | ENTIER | 3 | R-15 |
| DUREE_CONSERVATION_ANS | ENTIER | 10 | A-11 |
| TENTATIVES_CONNEXION_MAX | ENTIER | 5 | Sécurité |

**Exclu** : aucun paramètre ne concerne le solde négatif (D-11).

### A12 `journal_connexion` 🔒

`id`, `utilisateur_id` (FK, vide si l'identifiant saisi est inconnu), `identifiant_saisi`, `horodatage`, `resultat` ÉNUM(SUCCES, ECHEC_MDP, ECHEC_MFA, COMPTE_VERROUILLE, COMPTE_INACTIF, DECONNEXION, EXPIRATION), `methode` ÉNUM(LOCAL, SSO), `adresse_ip`, `agent`.

---

## 5. Domaine B — Référentiels

### B1 `tiers`

**Rôle** : bénéficiaire d'une sortie ou provenance d'une entrée (salarié, fournisseur, banque, direction…) (A-22).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| code | TEXTE(20) | ✔ | UQ |
| type | ÉNUM(SALARIE, FOURNISSEUR, PRESTATAIRE, BANQUE, DIRECTION, AUTRE) | ✔ | |
| nom | TEXTE(200) | ✔ | |
| matricule | TEXTE(30) | | UQ◐ si renseigné ; obligatoire pour SALARIE |
| service | TEXTE(100) | | |
| telephone | TEXTE(30) | | |
| reference_piece_identite | TEXTE(50) | | Pour un tiers non salarié recevant des fonds |
| plafond_encours_specifique | MONTANT | | Remplace PLAFOND_ENCOURS_DEFAUT (V-02-03) |
| statut | ÉNUM(ACTIF, INACTIF) | ✔ | Un tiers inactif ne peut recevoir aucune nouvelle opération, mais ses avances restent suivies |

### B2 `categorie_depense`

**Rôle** : nature de la dépense ; imputation comptable (A-10).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| code | TEXTE(20) | ✔ | UQ |
| libelle | TEXTE(100) | ✔ | |
| compte_comptable | TEXTE(20) | ✔ | Compte SYSCOHADA (ex. 6052, 6181…) |
| parent_id | UUID | | FK → `categorie_depense` (hiérarchie facultative) ; CK pas de cycle |
| nature | ÉNUM(CHARGE, PERTE_CAISSE, EXCEDENT_CAISSE) | ✔ | Les catégories PERTE_CAISSE et EXCEDENT_CAISSE sont **réservées** aux écritures ECM/ECE |
| statut | ÉNUM(ACTIVE, INACTIVE) | ✔ | |

### B3 `valeur_faciale`

**Rôle** : coupures comptées au billetage (D-18).

`id` PK · `devise` ÉNUM(XOF, XAF) · `type` ÉNUM(BILLET, PIECE) · `valeur` ENTIER (CK > 0) · `ordre` ENTIER · `active` BOOLÉEN. UQ (devise, type, valeur). Une valeur ayant servi à un comptage ne peut plus être modifiée, seulement désactivée.

### B4 `exercice`

`id` PK · `annee` ENTIER UQ · `date_debut`, `date_fin` DATE · `statut` ÉNUM(OUVERT, CLOS). Sert à la numérotation des pièces et à l'archivage.

### B5 `sequence_numerotation`

**Rôle** : compteurs de numéros de pièces, **sans trou** (A-09).

| Colonne | Type | Oblig. | Description |
|---|---|:-:|---|
| caisse_id | UUID | ✔ | PK, FK |
| type_piece | ÉNUM(AP, DJ, AS, RC, RF, AN, EC, CQ, CP, PC, PO, DR) | ✔ | PK |
| exercice_id | UUID | ✔ | PK, FK |
| dernier_numero | ENTIER | ✔ | CK ≥ 0 |

**Intégrité** : incrémentée sous verrou de ligne **dans la transaction** qui attribue le numéro ; si la transaction échoue, le numéro n'est pas consommé, donc aucun trou.

| Type de pièce | Objet | Numéro attribué à |
|---|---|---|
| AP | Approvisionnement | Soumission |
| DJ | Dépense justifiée | Soumission |
| AS | Autorisation de sortie | Soumission |
| RF | Remboursement de frais | Soumission |
| RC | Restitution en caisse | Comptabilisation (AJ-09) |
| AN | Demande d'annulation | Création |
| EC | Écart | Constat |
| CQ / CP | Clôture quotidienne / périodique | Création |
| PC | Passation | Création |
| PO | Reprise d'ouverture | Création |
| DR | Dérogation | Demande |

---

## 6. Domaine C — Opérations, décisions, dérogations, annulations

### C1 `operation`

**Rôle** : toute intention de mouvement d'espèces, avec son cycle de vie. Une **table unique** pour tous les types (V-02-01), avec des contraintes propres à chaque type.

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| type | ÉNUM(OUV, APP, DEP, AUT, RES, RBF) | ✔ | Non modifiable |
| categorie_autorisation | ÉNUM(DEFINITIVE, AVANCE) | | **CK : obligatoire si et seulement si type = AUT** ; non modifiable après la comptabilisation (RG-14) |
| reference_provisoire | TEXTE(30) | ✔ | UQ ; attribuée à la création |
| numero | TEXTE(20) | | UQ ; `TYPE-AAAA-NNNNNN` (§ B5) |
| exercice_id | UUID | | FK ; renseigné avec le numéro |
| statut | ÉNUM(BROUILLON, SOUMISE, APPROUVEE, REJETEE, ABANDONNEE, EXPIREE, COMPTABILISEE, ANNULEE) | ✔ | Transitions : doc 07 |
| tiers_id | UUID | ✔ | FK → `tiers` : bénéficiaire (sorties) ou provenance (entrées) |
| libelle | TEXTE(200) | ✔ | |
| motif | TEXTE(1000) | ✔ | |
| categorie_depense_id | UUID | | FK ; **CK obligatoire pour DEP, AUT, RBF** ; nature = CHARGE |
| reference_externe | TEXTE(50) | | N° de chèque, de facture… |
| date_evenement | DATE | ✔ | Date réelle du fait (≤ date du jour) |
| montant_demande | MONTANT | ✔ | CK > 0 |
| montant_approuve | MONTANT | | CK 0 < approuvé ≤ demandé ; vide pour RES et OUV |
| montant_execute | MONTANT | | Montant **réellement** remis ou reçu ⚙ |
| motif_execution_partielle | TEXTE(500) | | **CK obligatoire si exécuté < approuvé** |
| date_echeance_regularisation | DATE | | **CK obligatoire si et seulement si AUT/AVANCE** ; > date de création |
| avance_liee_id | UUID | | FK → `avance` ; **CK possible seulement pour RES et RBF** |
| depot_regularisation_id | UUID | | FK → `depot_regularisation` ; CK : exige `avance_liee_id` |
| operation_reference_id | UUID | | FK → `operation` (RES non liée, A-17 ; correction RG-34) |
| auteur_id | UUID | ✔ | FK → `utilisateur` |
| soumis_le | HORODATAGE | | |
| date_expiration_approbation | HORODATAGE | | Calculée à l'approbation |
| execute_le | HORODATAGE | | ⚙ |
| execute_par | UUID | | FK → `utilisateur` (CAI/CAS) ⚙ |
| signataire_nom | TEXTE(200) | | Personne ayant signé la remise ou la restitution |
| ecriture_id | UUID | | FK → `ecriture_journal` ; **UQ** ⚙ |

**Contraintes par type**

| Type | Approbation | `montant_execute` | Remise partielle | Particularités |
|---|---|---|:-:|---|
| OUV | Validation N3 | = demandé | — | **UQ◐ : une seule OUV comptabilisée par caisse** ; aucune écriture ne peut la précéder |
| APP | Confirmation N1+ (AJ-06) | = approuvé | — | Tiers de type BANQUE, DIRECTION ou AUTRE |
| DEP | N1+ selon plafond | = approuvé (A-06) | — | Au moins un justificatif ACTIF pour soumettre |
| AUT | N1+ selon plafond | ≤ approuvé | ✔ | AVANCE : éligibilité (D-10) |
| RES | **Aucune** (AJ-09) | = demandé | — | Si `avance_liee_id` : montant ≤ solde de l'avance |
| RBF | N1+ selon plafond | ≤ approuvé | ✔ | Justificatif obligatoire ; délai max (A-21) ; si lié à une avance : montant ≤ J − A (complément) |

**Règles d'intégrité**

| # | Règle |
|---|---|
| OP-01 | Les colonnes métier ne sont modifiables qu'en statut BROUILLON (déclencheur) ; ensuite, seules les colonnes de cycle de vie évoluent, et uniquement par les transitions autorisées |
| OP-02 | `statut = COMPTABILISEE` ⇔ `ecriture_id`, `montant_execute`, `execute_le`, `execute_par` renseignés |
| OP-03 | `statut = ANNULEE` ⇒ il existe une `demande_annulation` VALIDEE dont l'écriture cible est `ecriture_id` |
| OP-04 | `numero` renseigné ⇔ statut ∉ {BROUILLON, ABANDONNEE} (RES : à partir de COMPTABILISEE) |
| OP-05 | `execute_par` ≠ `auteur_id` n'est **pas** exigé (le caissier peut saisir et remettre) ; en revanche, l'approbateur ≠ l'auteur (PR-01) |
| OP-06 | Une opération ne peut référencer qu'un tiers ACTIF à la soumission |
| OP-07 | Une seule exécution : `montant_execute` ne peut être renseigné qu'une fois (D-20) |

### C2 `decision` 🔒

**Rôle** : toute décision humaine, en ajout seul (approbation, rejet, validation, décision d'écart, dérogation…). Elle **n'écrit jamais au journal** (D-07).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| operation_id | UUID | | FK |
| depot_regularisation_id | UUID | | FK |
| avance_id | UUID | | FK |
| demande_annulation_id | UUID | | FK |
| ecart_id | UUID | | FK |
| derogation_id | UUID | | FK |
| cloture_id | UUID | | FK |
| passation_id | UUID | | FK |
| type_decision | ÉNUM(APPROBATION, CONFIRMATION, REJET, RENVOI, RETRAIT, TRANSMISSION, VALIDATION, REFUS, MISE_EN_LITIGE, ORDRE_INVESTIGATION, DECISION_ECART, ACCORD, REVOCATION) | ✔ | |
| decideur_id | UUID | ✔ | FK → `utilisateur` |
| profil_id | UUID | ✔ | FK → `profil` : profil **au moment** de la décision (PR-08) |
| delegation_id | UUID | | FK → `delegation`, si la décision est prise par délégation |
| montant | MONTANT | | Montant approuvé ou décidé |
| commentaire | TEXTE(1000) | | **CK obligatoire pour REJET, RENVOI, RETRAIT, REFUS, MISE_EN_LITIGE, REVOCATION** |
| horodatage | HORODATAGE | ✔ | |

**Intégrité** :
- **CK : exactement une** des colonnes `*_id` d'objet est renseignée.
- `decideur_id` ≠ auteur, constatant ou demandeur de l'objet (PR-01) ; ≠ approbateur de l'opération d'origine pour une annulation (PR-02).
- `montant` ≤ plafond du profil (ou du délégant) pour le type d'objet ; au-delà, seule une décision `TRANSMISSION` est possible.

### C3 `derogation`

**Rôle** : autorisation exceptionnelle de remettre une avance malgré un blocage (D-10). **Jamais pour le solde** (D-11).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| numero | TEXTE(20) | ✔ | UQ (`DR-AAAA-NNNNNN`) |
| type | ÉNUM(AVANCE_ECHUE, PLAFOND_ENCOURS) | ✔ | |
| operation_id | UUID | ✔ | FK → `operation` (AUT/AVANCE) |
| tiers_id | UUID | ✔ | FK ; CK = tiers de l'opération |
| motif | TEXTE(1000) | ✔ | |
| demandeur_id | UUID | ✔ | FK → `utilisateur` |
| statut | ÉNUM(DEMANDEE, ACCORDEE, REFUSEE, CONSOMMEE, EXPIREE, REVOQUEE) | ✔ | |
| valable_jusqu_au | HORODATAGE | | Renseigné à l'accord |
| consommee_le | HORODATAGE | | Renseigné à la remise de l'opération ⚙ |

**Intégrité** : UQ◐ (operation_id, type) pour les statuts DEMANDEE, ACCORDEE, CONSOMMEE (AJ-10) ; l'accord est donné par un N2 ou N3 distinct du demandeur (A-02) ; une dérogation CONSOMMEE ne peut plus changer.

### C4 `demande_annulation`

**Rôle** : demande de contre-passation d'une écriture (AJ-02).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| numero | TEXTE(20) | ✔ | UQ (`AN-AAAA-NNNNNN`) |
| ecriture_cible_id | UUID | ✔ | FK → `ecriture_journal` ; **CK : type ≠ ANN** |
| motif | TEXTE(1000) | ✔ | |
| demandeur_id | UUID | ✔ | FK |
| statut | ÉNUM(DEMANDEE, VALIDEE, REFUSEE, RETIREE) | ✔ | |
| ecriture_annulation_id | UUID | | FK → `ecriture_journal` ; UQ ⚙ |
| operation_correctrice_id | UUID | | FK → `operation` (RG-34) |

**Intégrité** :
- **UQ◐ (ecriture_cible_id)** pour les statuts DEMANDEE et VALIDEE : au plus une annulation en cours ou réussie par écriture (RG-33).
- `statut = VALIDEE` ⇔ `ecriture_annulation_id` renseigné.
- Cible OUV, ECM ou ECE : validation N3 obligatoire.
- Cible AVA : pré-contrôle A-01 (doc 08 § 5).
- Cible d'entrée (OUV, APP, RES, ECE) : soumise au contrôle solde ≥ 0 (RG-36).

---

## 7. Domaine D — Avances et régularisations

### D1 `avance`

**Rôle** : fonds confiés à un bénéficiaire, à justifier (D-03, D-08). Créée **dans la transaction** de comptabilisation de l'écriture AVA (AJ-05), ou lors de la reprise (V-05-03).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| origine | ÉNUM(REMISE, REPRISE) | ✔ | |
| operation_origine_id | UUID | | FK → `operation` ; **UQ** ; CK obligatoire si REMISE, vide si REPRISE |
| reference_reprise | TEXTE(100) | | CK obligatoire si REPRISE (ligne de l'ancien fichier, PV de reprise) |
| tiers_id | UUID | ✔ | FK ; CK = tiers de l'opération d'origine |
| montant_avance | MONTANT | ✔ | **A** ; CK > 0 ; **CK = `montant_execute` de l'opération d'origine** (INV-09) |
| date_remise | DATE | ✔ | |
| date_echeance | DATE | ✔ | CK ≥ date_remise |
| statut | ÉNUM(OUVERTE, A_VALIDER, REGULARISEE, EN_LITIGE, ANNULEE) | ✔ | AJ-01 ; transitions : doc 07 |
| mise_en_litige_le | HORODATAGE | | |
| regularisee_le | HORODATAGE | | |

**Grandeurs dérivées** (vue `v_situation_avance`, § 14) : J, R, C, solde, `est_echue`, `en_regularisation`.

**Intégrité** :
- `REGULARISEE` ⇒ solde = 0 et une décision VALIDATION.
- `EN_LITIGE` ⇒ l'avance était échue au moment de la décision MISE_EN_LITIGE.
- `ANNULEE` ⇒ l'écriture AVA d'origine est annulée (doc 08 § 5).
- **Aucune transition vers un statut « dépense »** n'existe (D-08).

### D2 `depot_regularisation`

**Rôle** : remise par le bénéficiaire de justificatifs et/ou d'espèces au titre d'une avance (A-19 : dépôts multiples).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| avance_id | UUID | ✔ | FK |
| rang | ENTIER | ✔ | UQ (avance_id, rang) |
| depose_le | HORODATAGE | ✔ | |
| depose_par | UUID | ✔ | FK → `utilisateur` (CAI/CAS) |
| presente_par | TEXTE(200) | ✔ | Bénéficiaire ou mandataire |
| statut | ÉNUM(DEPOSE, ACCEPTE, PARTIELLEMENT_ACCEPTE, REFUSE, RETIRE) | ✔ | |
| commentaire | TEXTE(1000) | | |

**Intégrité** : dépôt impossible sur une avance REGULARISEE ou ANNULEE ; statut final calculé à partir des statuts des lignes.

### D3 `ligne_justificatif`

**Rôle** : un justificatif présenté pour une avance. **Ne génère jamais d'écriture** (RG-61).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| depot_regularisation_id | UUID | ✔ | FK |
| document_id | UUID | ✔ | FK → `document` (A-14 : numérisation obligatoire) |
| fournisseur | TEXTE(200) | ✔ | |
| fournisseur_normalise | TEXTE(200) | ✔ | Majuscules, sans espaces ni ponctuation (détection de doublons) |
| numero_piece | TEXTE(50) | ✔ | |
| date_piece | DATE | ✔ | CK ≥ date de remise de l'avance − tolérance 🟡 |
| montant | MONTANT | ✔ | CK > 0 |
| categorie_depense_id | UUID | ✔ | FK (nature CHARGE) |
| statut | ÉNUM(PROPOSEE, ACCEPTEE, REFUSEE, DETACHEE) | ✔ | |
| motif_statut | TEXTE(500) | | CK obligatoire si REFUSEE ou DETACHEE |

**Intégrité** :
- **Anti-réutilisation (INV-17)** : un même `document_id` ne peut être ACCEPTÉ ou PROPOSÉ que sur une seule ligne, et ne peut pas être en même temps rattaché ACTIF comme justificatif à une opération DEP ou RBF.
- Alerte (non bloquante 🟡) si le couple (`fournisseur_normalise`, `numero_piece`) existe déjà parmi les justificatifs actifs.

### D4 `note_avance` 🔒

`id`, `avance_id` FK, `auteur_id` FK, `horodatage`, `nature` ÉNUM(INFORMATION, PROCEDURE_EXTERNE, CONTACT_BENEFICIAIRE), `texte` TEXTE(2000). Une note PROCEDURE_EXTERNE (ex. retenue sur salaire) **ne change pas** le statut de l'avance (D-21).

### D5 `relance` 🔒

`id`, `avance_id` FK, `type` ÉNUM(PREVENTIVE, ECHEANCE, RELANCE, ESCALADE), `rang` ENTIER, `horodatage`, `destinataires` TEXTE, `canal` ÉNUM(APPLICATION, COURRIEL, IMPRESSION), `notification_id` FK. Générée par la tâche planifiée (UC-60).

---

## 8. Domaine E — Journal de caisse

### E1 `ecriture_journal` 🔒 ⚙

**Rôle** : **seule** table représentant des mouvements réels d'espèces (D-07). Alimentée **exclusivement** par M08.

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| numero | ENTIER | ✔ | **UQ (caisse_id, numero)** ; continu à partir de 1 (AJ-12) |
| type | ÉNUM(OUV, APP, DEP, SOD, AVA, RES, RBF, ECM, ECE, ANN) | ✔ | |
| sens | ÉNUM(ENTREE, SORTIE) | ✔ | CK cohérent avec le type (tableau ci-dessous) |
| montant | MONTANT | ✔ | **CK > 0** |
| solde_avant | MONTANT | ✔ | CK ≥ 0 |
| solde_apres | MONTANT | ✔ | **CK ≥ 0** (D-11) ; **CK = solde_avant + montant (ENTREE) ou − montant (SORTIE)** |
| journee_id | UUID | ✔ | FK → `journee_caisse` (statut OUVERTE au moment de l'insertion) |
| date_comptabilisation | DATE | ✔ | = date de la journée = date serveur du jour |
| date_evenement | DATE | ✔ | ≤ date_comptabilisation |
| horodatage | HORODATAGE | ✔ | Horloge serveur |
| operation_id | UUID | | FK → `operation` ; **UQ** |
| ecart_id | UUID | | FK → `ecart` ; **UQ** |
| demande_annulation_id | UUID | | FK → `demande_annulation` ; **UQ** |
| ecriture_annulee_id | UUID | | FK → `ecriture_journal` ; **UQ** |
| demande_comptabilisation_id | UUID | ✔ | FK → `demande_comptabilisation` ; **UQ** |
| tiers_id | UUID | | FK (copie figée) |
| categorie_depense_id | UUID | | FK (copie figée, pour l'export comptable) |
| libelle | TEXTE(200) | ✔ | Copie figée |
| utilisateur_id | UUID | ✔ | FK : caissier ou valideur ayant déclenché l'écriture |
| signataire_nom | TEXTE(200) | | |
| empreinte_precedente | EMPREINTE | ✔ | = empreinte de l'écriture n−1 |
| empreinte | EMPREINTE | ✔ | SHA-256 de (empreinte_precedente ‖ contenu canonique de l'écriture) |

**Cohérence type ↔ source ↔ sens (CK)**

| Type | Sens | Source obligatoire (une seule) | Autres sources |
|---|---|---|---|
| OUV, APP, RES | ENTREE | `operation_id` (type correspondant) | vides |
| DEP, SOD, AVA, RBF | SORTIE | `operation_id` (DEP, AUT/DEFINITIVE, AUT/AVANCE, RBF) | vides |
| ECE | ENTREE | `ecart_id` (excédent) | vides |
| ECM | SORTIE | `ecart_id` (manquant) | vides |
| ANN | **inverse** de l'écriture annulée | `demande_annulation_id` **et** `ecriture_annulee_id` | `operation_id`, `ecart_id` vides |

**Intégrité spécifique** :
- ANN : `montant` = montant de l'écriture annulée ; `ecriture_annulee_id` désigne une écriture qui n'est pas elle-même de type ANN ; elle est égale à `ecriture_cible_id` de la demande.
- Aucune écriture ne peut précéder l'OUV (numéro 1 = OUV).
- **Déclencheurs** refusant toute modification et toute suppression ; seul le rôle de base de données de M08 dispose du droit d'insertion.

### E2 `demande_comptabilisation` 🔒

**Rôle** : trace de chaque demande adressée à M08, porteuse de la **clé d'idempotence** (AJ-04).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| cle_idempotence | TEXTE(80) | ✔ | **UQ** ; générée par le client au moment de l'action « Fonds remis / reçus », de la validation d'annulation ou de la régularisation d'écart |
| caisse_id | UUID | ✔ | FK |
| type_source | ÉNUM(OPERATION, ANNULATION, ECART) | ✔ | |
| source_id | UUID | ✔ | Identifiant de la source |
| montant_demande | MONTANT | ✔ | |
| demandeur_id | UUID | ✔ | FK |
| recue_le | HORODATAGE | ✔ | |
| resultat | ÉNUM(ACCEPTEE, REFUSEE) | ✔ | |
| code_refus | ÉNUM(SOLDE_INSUFFISANT, JOURNEE_CLOSE, ETAT_INVALIDE, DEJA_COMPTABILISEE, MONTANT_INVALIDE, INELIGIBLE, CAISSE_INACTIVE, INTEGRITE_SUSPENDUE) | | CK obligatoire si REFUSEE |
| ecriture_id | UUID | | FK ; CK renseignée si et seulement si ACCEPTEE |

Une demande refusée est enregistrée dans une transaction distincte, pour que le refus soit tracé même si la transaction de comptabilisation a été annulée.

### E3 `journee_caisse`

**Rôle** : unité de clôture quotidienne. Créée **au premier mouvement** de la journée (D-19 : un jour sans mouvement n'a pas de journée à clôturer).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| date | DATE | ✔ | **UQ (caisse_id, date)** |
| statut | ÉNUM(OUVERTE, CLOSE_PROVISOIRE, CLOSE_DEFINITIVE) | ✔ | |
| cloture_quotidienne_id | UUID | | FK → `cloture` (type QUOTIDIENNE) |

**Intégrité** : une seule journée OUVERTE par caisse, et c'est celle de la date du jour ; aucune écriture sur une journée close (AJ-08) ; `CLOSE_*` ⇒ `cloture_quotidienne_id` renseigné.

---

## 9. Domaine F — Comptages, écarts, clôtures, passations

### F1 `comptage` 🔒

**Rôle** : constat physique des espèces par billetage, à un instant donné.

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| contexte | ÉNUM(CLOTURE_QUOTIDIENNE, CLOTURE_PERIODIQUE, PASSATION, INOPINE, REPRISE) | ✔ | |
| horodatage | HORODATAGE | ✔ | |
| compteur_id | UUID | ✔ | FK → `utilisateur` |
| temoin_id | UUID | | FK ; CK obligatoire pour PASSATION et CLOTURE_PERIODIQUE (V-02-02) ; ≠ compteur |
| derniere_ecriture_id | UUID | | FK : point d'arrêt du solde théorique |
| solde_theorique | MONTANT | ✔ | Figé |
| total_physique | MONTANT | ✔ | CK = Σ sous-totaux des lignes |
| ecart_brut | ENTIER | ✔ | CK = total_physique − solde_theorique (signé) |
| ecart_reporte | ENTIER | ✔ | Σ des écarts antérieurs non encore traités (S-12), signé |
| ecart_nouveau | ENTIER | ✔ | CK = ecart_brut − ecart_reporte (signé) |

### F2 `ligne_comptage` 🔒

`comptage_id` (PK, FK) · `valeur_faciale_id` (PK, FK) · `quantite` ENTIER (CK ≥ 0) · `sous_total` MONTANT (CK = quantité × valeur).

### F3 `ecart`

**Rôle** : différence entre physique et théorique révélée par un comptage, avec sa procédure (D-05, D-15).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| numero | TEXTE(20) | ✔ | UQ (`EC-AAAA-NNNNNN`) |
| comptage_id | UUID | ✔ | FK ; **UQ** (1-1) ; CK : `ecart_nouveau` du comptage ≠ 0 |
| journee_id | UUID | | FK : journée d'origine (comptage de clôture) |
| sens | ÉNUM(MANQUANT, EXCEDENT) | ✔ | CK cohérent avec le signe de `ecart_nouveau` |
| montant | MONTANT | ✔ | Valeur absolue de `ecart_nouveau` ; CK > 0 |
| statut | ÉNUM(CONSTATE, EXPLIQUE, EN_INVESTIGATION, DECISION_PROPOSEE, DECIDE, REGULARISE, RESOLU_SANS_ECRITURE) | ✔ | Transitions : doc 07 |
| constate_par | UUID | ✔ | FK |
| explication | TEXTE(2000) | | CK obligatoire à partir de EXPLIQUE |
| nature_decision | ÉNUM(PERTE_CAISSE, EXCEDENT_CONSTATE, CORRECTION_TOTALE, CORRECTION_ET_REGULARISATION, RESPONSABILITE_PERSONNE) | | Renseignée à DECIDE |
| personne_responsable_id | UUID | | FK → `tiers` ; seulement si RESPONSABILITE_PERSONNE (D-15 : jamais par défaut) |
| montant_a_regulariser | MONTANT | | CK = montant − Σ impacts des corrections (AJ-07) ; ≥ 0 |
| ecriture_id | UUID | | FK → `ecriture_journal` (ECM/ECE) ; UQ ⚙ |
| resolu_le | HORODATAGE | | |

**Intégrité** :
- `REGULARISE` ⇔ `ecriture_id` renseigné et `montant_a_regulariser` > 0 ; l'écriture est ECM si MANQUANT, ECE si EXCEDENT, de montant `montant_a_regulariser`.
- `RESOLU_SANS_ECRITURE` ⇔ `montant_a_regulariser` = 0 (corrections couvrant tout l'écart).
- La décision émane d'un N2 (sous `SEUIL_DECISION_ECART_N3`) ou d'un N3, distinct de `constate_par`.

### F4 `ecart_correction` (association N-N)

**Rôle** : rattache à un écart les opérations ou annulations qui l'expliquent (opération oubliée, opération erronée) (AJ-07).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| ecart_id | UUID | ✔ | FK |
| operation_id | UUID | | FK → `operation` |
| demande_annulation_id | UUID | | FK → `demande_annulation` |
| impact | ENTIER | ✔ | Effet signé sur l'écart (+ ou −) |
| commentaire | TEXTE(500) | ✔ | |

**Intégrité** : **CK exactement une** source ; l'opération ou l'annulation doit être COMPTABILISEE ou VALIDEE pour être prise en compte ; UQ (ecart_id, operation_id) et UQ (ecart_id, demande_annulation_id).

### F5 `investigation`

`id` PK · `ecart_id` FK · `ordonnee_par_decision_id` FK → `decision` · `investigateur_id` FK (N2, N3 ou CTL ; ≠ constatant) · `debut_le`, `fin_le` · `constats` TEXTE · `conclusions` TEXTE (CK obligatoire si TERMINEE) · `statut` ÉNUM(EN_COURS, TERMINEE, ANNULEE). Contrainte : une seule investigation EN_COURS par écart.

### F6 `cloture`

**Rôle** : arrêté d'une période de caisse, quotidienne ou périodique (D-09, D-13).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| numero | TEXTE(20) | ✔ | UQ (`CQ-…` ou `CP-…`) |
| type | ÉNUM(QUOTIDIENNE, PERIODIQUE) | ✔ | |
| periodicite | ÉNUM(HEBDOMADAIRE, MENSUELLE, ANNUELLE) | | CK obligatoire si et seulement si PERIODIQUE |
| date_debut, date_fin | DATE | ✔ | CK fin ≥ début |
| statut | ÉNUM(EN_COURS, PROVISOIRE, DEFINITIVE, ABANDONNEE) | ✔ | Transitions : doc 07 |
| comptage_id | UUID | | FK ; **CK obligatoire pour QUOTIDIENNE** ; facultatif pour PERIODIQUE (A-04) |
| cloture_precedente_id | UUID | | FK → `cloture` (même type et périodicité) ; chaînage |
| premiere_ecriture_id, derniere_ecriture_id | UUID | | FK : bornes de la période |
| solde_ouverture | MONTANT | ✔ | CK = solde de clôture de la précédente |
| total_entrees, total_sorties | MONTANT | ✔ | Figés |
| solde_theorique | MONTANT | ✔ | **CK = ouverture + entrées − sorties** |
| solde_physique | MONTANT | | Issu du comptage |
| ecart_nouveau, ecart_reporte | ENTIER | | Copiés du comptage |
| total_engagements | MONTANT | ✔ | Figé |
| total_avances_ouvertes | MONTANT | ✔ | Figé ; nombre d'avances échues et en litige figé également |
| reserves | TEXTE(2000) | | **CK obligatoire si PROVISOIRE** |
| prepare_par | UUID | ✔ | FK |
| pv_document_id | UUID | | FK → `document` (PV généré) |

**Intégrité** :
- **QUOTIDIENNE** : couvre la ou les journées avec mouvement depuis la clôture précédente (D-19) ; passe DEFINITIVE seulement si aucun écart lié n'est ouvert et si la clôture précédente est DEFINITIVE (S-14).
- **PERIODIQUE** : DEFINITIVE seulement si **toutes** les journées couvertes sont CLOSE_DEFINITIVE (A-04) et après VALIDATION par N2/N3.
- Les montants figés ne changent plus après le passage de EN_COURS à PROVISOIRE ou DEFINITIVE.

### F7 `cloture_journee` (association N-N)

`cloture_id` (PK, FK) · `journee_id` (PK, FK). Une journée appartient à **exactement une** clôture QUOTIDIENNE (non abandonnée) et à zéro ou plusieurs clôtures PERIODIQUES (mensuelle, annuelle…), au plus une par périodicité.

### F8 `passation`

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| numero | TEXTE(20) | ✔ | UQ (`PC-…`) |
| caissier_sortant_id, caissier_entrant_id | UUID | ✔ | FK ; CK différents |
| comptage_id | UUID | ✔ | FK ; UQ (1-1) ; contexte PASSATION |
| date_effet | HORODATAGE | ✔ | |
| reserves | TEXTE(2000) | | |
| statut | ÉNUM(EN_COURS, SIGNEE, ABANDONNEE) | ✔ | |
| pv_document_id | UUID | | FK |

**Intégrité** : passation SIGNEE ⇒ affectations CAI mises à jour à `date_effet` (fin pour le sortant, début pour l'entrant) ; écart éventuel ⇒ création d'un `ecart` suivant la procédure normale.

---

## 10. Domaine G — Documents et impressions

### G1 `document` 🔒

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| nom_fichier | TEXTE(255) | ✔ | |
| type_mime | TEXTE(100) | ✔ | Liste autorisée : PDF, JPEG, PNG (🟡) |
| taille_octets | ENTIER | ✔ | CK ≤ taille maximale paramétrée |
| empreinte | EMPREINTE | ✔ | **UQ** : un même fichier n'est stocké qu'une fois, ce qui permet de détecter les réutilisations |
| cle_stockage | TEXTE(300) | ✔ | Emplacement dans le stockage objet |
| origine | ÉNUM(IMPORTE, GENERE) | ✔ | |
| importe_par | UUID | ✔ | FK |

### G2 `rattachement_document`

**Rôle** : lien entre un document et l'objet qu'il justifie (association N-N avec rôle).

| Colonne | Type | Oblig. | Description / contrainte |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| document_id | UUID | ✔ | FK |
| role | ÉNUM(JUSTIFICATIF, PIECE_PROVENANCE, PIECE_GENEREE, PV, PIECE_INVESTIGATION, AUTRE) | ✔ | |
| operation_id, avance_id, ecart_id, investigation_id, cloture_id, passation_id, demande_annulation_id, derogation_id | UUID | | FK ; **CK exactement une** renseignée |
| statut | ÉNUM(ACTIF, DETACHE) | ✔ | |
| detache_le, detache_par, motif_detachement | | | CK obligatoires si DETACHE |

**Intégrité** :
- Un document de rôle JUSTIFICATIF ne peut être ACTIF que sur **un seul** objet (et pas en même temps sur une `ligne_justificatif` active) (INV-17).
- Après la comptabilisation de l'objet, un rattachement ne peut plus être détaché, sauf dans le cadre d'une annulation (RG-58).
- Soumission d'une DEP ou d'un RBF impossible sans au moins un JUSTIFICATIF ACTIF.

### G3 `impression` 🔒

`id` · `document_id` FK (PDF généré) · `type_piece` (§ B5) · `operation_id` / `ecart_id` / `cloture_id` / `passation_id` / `avance_id` / `demande_annulation_id` (CK exactement une) · `nature` ÉNUM(ORIGINAL, DUPLICATA) · `rang_duplicata` ENTIER · `utilisateur_id` · `horodatage`. **UQ◐** : un seul ORIGINAL par (objet, type de pièce) (DOC-05).

---

## 11. Domaine H — Historique et notifications

### H1 `evenement_historique` 🔒

**Rôle** : « ligne de vie » de chaque objet (D-06). Toute transition, décision, impression ou export y est enregistré.

| Colonne | Type | Oblig. | Description |
|---|---|:-:|---|
| id | UUID | ✔ | PK |
| caisse_id | UUID | ✔ | FK |
| horodatage | HORODATAGE | ✔ | |
| utilisateur_id | UUID | | FK ; vide pour un événement système |
| profil_id | UUID | | FK |
| type_objet | ÉNUM(OPERATION, AVANCE, DEPOT, ECART, CLOTURE, PASSATION, DEROGATION, ANNULATION, ECRITURE, UTILISATEUR, PARAMETRE, PLAFOND, TIERS, CATEGORIE, EXPORT, SYSTEME) | ✔ | |
| objet_id | UUID | ✔ | Référence **polymorphe** (justifiée : journal d'audit en ajout seul ; la cohérence est assurée par l'application) |
| type_evenement | TEXTE(60) | ✔ | Ex. `OPERATION.SOUMISE`, `AVANCE.MISE_EN_LITIGE` |
| statut_avant, statut_apres | TEXTE(30) | | |
| donnees_avant, donnees_apres | JSON | | Valeurs modifiées (brouillons, paramètres…) |
| commentaire | TEXTE(2000) | | |
| adresse_ip | TEXTE(45) | | V-02-04 |
| correlation_id | UUID | | Regroupe les événements d'une même action |
| empreinte_precedente, empreinte | EMPREINTE | ✔ | Chaînage (🟡, comme pour le journal) |

### H2 `notification`

`id` · `destinataire_id` FK · `type` TEXTE · `type_objet`, `objet_id` · `canal` ÉNUM(APPLICATION, COURRIEL) · `cree_le`, `envoye_le`, `lu_le` · `statut` ÉNUM(A_ENVOYER, ENVOYEE, ECHEC, LUE). Les notifications peuvent être purgées après la durée de conservation ; l'historique ne l'est jamais avant la durée légale.

---

## 12. Relations et cardinalités

### 12.1 Relations un à un

| Relation | Cardinalité | Garantie |
|---|---|---|
| `caisse` — `etat_caisse` | 1 — 1 | PK = FK |
| `operation` — `ecriture_journal` (comptabilisation) | 1 — 0..1 | UQ `ecriture_journal.operation_id` |
| `operation` (AUT/AVANCE) — `avance` | 1 — 0..1 | UQ `avance.operation_origine_id` |
| `comptage` — `ecart` | 1 — 0..1 | UQ `ecart.comptage_id` |
| `comptage` — `passation` | 1 — 0..1 | UQ `passation.comptage_id` |
| `ecart` — `ecriture_journal` (ECM/ECE) | 1 — 0..1 | UQ `ecriture_journal.ecart_id` |
| `demande_annulation` — `ecriture_journal` (ANN) | 1 — 0..1 | UQ `ecriture_journal.demande_annulation_id` |
| `ecriture_journal` — `ecriture_journal` (annulée par) | 1 — 0..1 | UQ `ecriture_journal.ecriture_annulee_id` |
| `demande_comptabilisation` — `ecriture_journal` | 1 — 0..1 | UQ `ecriture_journal.demande_comptabilisation_id` |
| `utilisateur` — `tiers` | 0..1 — 0..1 | Lien facultatif |
| `journee_caisse` — `cloture` (quotidienne) | 1..n — 1 | Une journée → une seule clôture quotidienne |

### 12.2 Relations un à plusieurs (principales)

| Parent (1) | Enfant (n) | Remarque |
|---|---|---|
| `entreprise` | `caisse` | |
| `caisse` | toutes les tables métier | Préparation multi-caisse |
| `tiers` | `operation`, `avance`, `derogation` | |
| `categorie_depense` | `operation`, `ligne_justificatif`, `ecriture_journal` | |
| `utilisateur` | `operation` (auteur, exécutant), `decision`, `comptage`, `evenement_historique`… | |
| `operation` | `decision`, `derogation` (≤ 1 par type), `rattachement_document`, `impression` | |
| `avance` | `depot_regularisation`, `note_avance`, `relance`, `operation` (RES/RBF liées) | |
| `depot_regularisation` | `ligne_justificatif`, `operation` (RES/RBF du dépôt) | |
| `ecart` | `investigation`, `decision`, `ecart_correction` | |
| `ecriture_journal` | `demande_annulation` (une seule VALIDEE ou DEMANDEE) | |
| `journee_caisse` | `ecriture_journal` | |
| `cloture` | `cloture` (précédente → suivante) | Chaîne |
| `exercice` | `operation`, `sequence_numerotation` | |
| `profil` | `plafond_approbation` | |
| `document` | `rattachement_document`, `ligne_justificatif`, `impression` | |

### 12.3 Relations plusieurs à plusieurs

| Relation | Table d'association | Attributs portés |
|---|---|---|
| `profil` ↔ `permission` | `profil_permission` | — |
| `utilisateur` ↔ `profil` (par caisse) | `affectation_profil` | Période, périmètre, motif |
| `cloture` ↔ `journee_caisse` | `cloture_journee` | — |
| `ecart` ↔ `operation` / `demande_annulation` | `ecart_correction` | Impact, commentaire |
| `document` ↔ objets métier | `rattachement_document` | Rôle, statut |

---

## 13. Diagrammes entité-association

Notation Mermaid : `||` exactement un · `o|` zéro ou un · `|{` un ou plusieurs · `o{` zéro ou plusieurs.

### 13.1 Opérations, journal et avances

```mermaid
erDiagram
  caisse ||--|| etat_caisse : "a"
  caisse ||--o{ journee_caisse : "découpée en"
  tiers ||--o{ operation : "bénéficiaire / provenance"
  categorie_depense o|--o{ operation : "impute"
  utilisateur ||--o{ operation : "auteur"
  operation ||--o{ decision : "décisions"
  operation ||--o{ derogation : "au plus 1 par type"
  operation ||--o| ecriture_journal : "comptabilisée par"
  demande_comptabilisation ||--o| ecriture_journal : "produit"
  journee_caisse ||--o{ ecriture_journal : "contient"
  operation ||--o| avance : "ouvre (AUT avance)"
  avance ||--o{ depot_regularisation : "dépôts"
  depot_regularisation ||--|{ ligne_justificatif : "lignes"
  avance ||--o{ operation : "RES / RBF liées"
  avance ||--o{ note_avance : "notes"
  avance ||--o{ relance : "relances"
  ecriture_journal ||--o{ demande_annulation : "cible"
  demande_annulation ||--o| ecriture_journal : "produit ANN"
  ecriture_journal o|--o| ecriture_journal : "annule"
```

### 13.2 Contrôle : comptages, écarts, clôtures

```mermaid
erDiagram
  comptage ||--|{ ligne_comptage : "billetage"
  valeur_faciale ||--o{ ligne_comptage : "coupure"
  comptage ||--o| ecart : "révèle"
  ecart ||--o{ investigation : "investigations"
  ecart ||--o{ decision : "décisions"
  ecart ||--o{ ecart_correction : "corrections"
  operation ||--o{ ecart_correction : "explique"
  demande_annulation ||--o{ ecart_correction : "explique"
  ecart ||--o| ecriture_journal : "régularisé par ECM / ECE"
  cloture o|--o| comptage : "s'appuie sur"
  cloture ||--|{ cloture_journee : "couvre"
  journee_caisse ||--|{ cloture_journee : "appartient à"
  cloture o|--o| cloture : "précédente"
  passation ||--|| comptage : "comptage contradictoire"
```

### 13.3 Sécurité, documents, historique

```mermaid
erDiagram
  utilisateur ||--o{ affectation_profil : "reçoit"
  profil ||--o{ affectation_profil : "attribué via"
  caisse ||--o{ affectation_profil : "sur"
  profil ||--o{ profil_permission : "accorde"
  permission ||--o{ profil_permission : "accordée via"
  profil ||--o{ plafond_approbation : "plafonds"
  utilisateur ||--o{ delegation : "délègue"
  utilisateur ||--o{ journal_connexion : "connexions"
  document ||--o{ rattachement_document : "rattaché via"
  operation ||--o{ rattachement_document : "pièces"
  document ||--o{ ligne_justificatif : "justifie"
  document ||--o{ impression : "imprimé"
  utilisateur ||--o{ evenement_historique : "réalise"
  parametre ||--|{ parametre_valeur : "valeurs datées"
  exercice ||--o{ sequence_numerotation : "compteurs"
```

---

## 14. Grandeurs dérivées (vues)

Ces grandeurs sont **calculées** et jamais saisies (MC-02).

| Vue | Définition |
|---|---|
| `v_solde_caisse` | Σ(ENTREE) − Σ(SORTIE) du journal ; doit être égale à `etat_caisse.solde_courant` |
| `v_engagements` | Σ `montant_approuve` des opérations de sortie APPROUVEE |
| `v_solde_disponible` | Solde − engagements |
| `v_situation_avance` | Pour chaque avance : **A** ; **J** = Σ lignes ACCEPTEE ; **R** = Σ RES liées COMPTABILISEE ; **C** = Σ RBF liées COMPTABILISEE ; **solde = A − J − R + C** ; `est_echue` = (solde > 0 et date du jour > échéance et statut ∈ {OUVERTE, EN_LITIGE}) ; `en_regularisation` = au moins un dépôt non retiré |
| `v_encours_tiers` | Σ soldes des avances OUVERTE / A_VALIDER / EN_LITIGE + Σ `montant_approuve` des AUT/AVANCE APPROUVEE non remises (A-03) |
| `v_eligibilite_avance` | Pour un tiers : avance échue ou en litige existante (oui/non) ; encours ; plafond applicable ; marge |
| `v_ecart_reporte` | Σ signée des écarts non REGULARISE et non RESOLU_SANS_ECRITURE, déduction faite des corrections déjà comptabilisées |
| `v_depenses_par_nature` | DEP + SOD + RBF (via catégorie) + lignes de justificatifs ACCEPTEE, moins les annulations (RP-10) |

> Une RES ou un RBF lié **annulé** sort automatiquement de R ou C (son statut passe à ANNULEE) : le solde de l'avance se recalcule sans autre action.

---

## 15. Règles d'intégrité transverses

| # | Règle | Mécanisme |
|---|---|---|
| RI-01 | Journal, décisions, historique, comptages, documents, connexions : **ajout seul** | Déclencheurs + droits de base de données |
| RI-02 | Seul M08 insère dans `ecriture_journal` et modifie `etat_caisse` | Rôle de base de données dédié ; aucun autre rôle n'a ces droits |
| RI-03 | Solde jamais négatif | CK sur `solde_apres`, `etat_caisse.solde_courant` ; contrôle transactionnel sous verrou |
| RI-04 | Une comptabilisation par opération, par écart, par demande d'annulation, par demande de comptabilisation | Contraintes UQ (§ 12.1) |
| RI-05 | Chaînage et continuité | `numero` continu ; `empreinte_precedente` ; contrôle quotidien (doc 08 § 7) |
| RI-06 | Aucune écriture dans une journée close ni à une date autre que celle du jour | CK + contrôle M08 |
| RI-07 | Séparation des tâches | Contrôles applicatifs sur `decision` + incompatibilités d'affectation |
| RI-08 | Concurrence sur les objets métier | Colonne `version` (verrouillage optimiste) ; `etat_caisse` verrouillée de manière exclusive pendant la comptabilisation |
| RI-09 | Référentiels jamais supprimés | Désactivation uniquement ; FK sans suppression en cascade |
| RI-10 | Montants entiers positifs | Type MONTANT ; CK > 0 sur tous les montants de mouvement |
| RI-11 | Horodatage serveur | Aucune date ou heure de comptabilisation fournie par le client |

---

## 16. Points à valider

| # | Point | Proposition |
|---|---|---|
| **Q-42** | AJ-08 : après la clôture du jour J (même provisoire), plus aucune écriture le jour J | Oui. Une urgence après la clôture attend le lendemain, ou bien la clôture est faite en fin de journée |
| V-06-01 | Ajustements AJ-01 à AJ-12 | À valider |
| V-06-02 | Doublon (fournisseur, n° de pièce) : alerte bloquante ou simple avertissement | Avertissement, avec confirmation motivée et historisée |
| V-06-03 | Formats de fichiers acceptés et taille maximale | PDF, JPEG, PNG ; 10 Mo |
| V-06-04 | Chaînage par empreinte appliqué aussi à l'historique | Oui |
| V-06-05 | Tolérance sur la date d'un justificatif antérieur à la remise de l'avance | 0 jour (justificatif postérieur ou égal à la remise) |
