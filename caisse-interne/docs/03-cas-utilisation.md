# 03 — Cas d'utilisation et flux critiques

| Élément | Valeur |
|---|---|
| Version | 0.1 — Étape 2 |
| Références | `01-architecture-initiale.md` v0.4 · `02-modele-conceptuel-donnees.md` |
| Statut | **Proposition à valider** |

Profils : **CAI** Caissier · **DEM** Demandeur · **N1** Responsable de service · **N2** Responsable financier · **N3** Direction · **CTL** Contrôleur · **CPT** Comptable · **ADM** Administrateur (voir doc 04).

> **Note** : les transitions d'état détaillées sont dans le **document 07** et le mécanisme de comptabilisation dans le **document 08** ; ils priment en cas d'écart (notamment AJ-01 : états de l'avance, AJ-06 : approvisionnement).

---

## 1. Catalogue des cas d'utilisation

| Code | Cas d'utilisation | Acteur principal | Module | Écrit au journal |
|---|---|---|---|:-:|
| UC-01 | Se connecter (MFA) | Tous | M01 | — |
| UC-02 | Gérer utilisateurs, profils, délégations | ADM | M01 | — |
| UC-03 | Paramétrer plafonds, délais, encours, billetage, catégories | ADM | M02 | — |
| UC-04 | Gérer les tiers | CAI, ADM | M02 | — |
| UC-05 | Reprendre le solde d'ouverture (Excel) | CAI + N3 | M16 | **OUV** |
| UC-10 | Enregistrer un approvisionnement | CAI | M03 | — |
| UC-11 | Confirmer un approvisionnement | N1+ | M03 | **APP** |
| UC-12 | Saisir une dépense justifiée | CAI | M04 | — |
| UC-13 | Demander une autorisation de sortie (définitive ou avance) | CAI, DEM | M05 | — |
| UC-14 | Saisir une demande de remboursement de frais | CAI, DEM | M06b | — |
| UC-15 | Approuver, rejeter ou renvoyer une opération | N1/N2/N3 | M07 | — |
| UC-16 | Imprimer une autorisation (original ou duplicata) | CAI | M05/M11 | — |
| UC-17 | **Remettre les fonds** (totalement ou partiellement) | CAI | M05/M06/M04 | **DEP / SOD / AVA / RBF** |
| UC-18 | Enregistrer une restitution en caisse | CAI | M06a | **RES** |
| UC-20 | **Demander une dérogation** | CAI, N1 | M07 | — |
| UC-21 | Approuver ou refuser une dérogation | N2/N3 | M07 | — |
| UC-22 | **Déposer une régularisation d'avance** | CAI | M17 | RES ou RBF si espèces |
| UC-23 | Valider ou refuser une régularisation | N1+ | M17 | — |
| UC-24 | Mettre une avance en litige | N2+ | M17 | — |
| UC-25 | Ajouter une note à une avance | CAI, N1+ | M17 | — |
| UC-30 | **Demander une annulation** | CAI, N1 | M09 | — |
| UC-31 | Valider une annulation | N1+ (≠ demandeur) | M09 | **ANN** |
| UC-40 | **Effectuer un comptage et une clôture quotidienne** | CAI | M10 | — |
| UC-41 | **Traiter un écart** (explication, investigation, décision) | CAI, N2/N3, CTL | M10/M07 | **ECM / ECE** ou opération normale |
| UC-42 | Clôturer définitivement une journée | N1+ ou automatique (S-15) | M10 | — |
| UC-43 | Clôture périodique | CAI + N2 | M10 | — |
| UC-44 | Passation de caisse | CAI sortant + entrant + N1+ | M10 | — |
| UC-50 | Consulter le tableau de bord | Tous selon les droits | M13 | — |
| UC-51 | Produire un rapport, exporter en PDF/Excel | Selon les droits | M12 | — |
| UC-52 | Consulter la ligne de vie d'un objet | CTL, N1+ | M14 | — |
| UC-53 | Vérifier l'authenticité d'une pièce (QR code) | Tous | M05 | — |
| UC-60 | Relances automatiques des avances | Système | M15/M17 | — |
| UC-61 | Contrôle quotidien d'intégrité du journal | Système | M08 | — |

---

## 2. Cas détaillés

### UC-13 — Demander une autorisation de sortie

| Rubrique | Contenu |
|---|---|
| Acteurs | CAI ou DEM (auteur) ; système |
| Préconditions | Bénéficiaire référencé ; utilisateur habilité |
| Scénario nominal | 1. L'auteur choisit la catégorie (**définitive** ou **avance**). 2. Il saisit bénéficiaire, montant, motif, catégorie de dépense et, pour une avance, l'échéance (par défaut : délai paramétré). 3. Pour une avance, le système **contrôle l'éligibilité** : aucune avance échue ou en litige, encours + montant ≤ plafond. 4. L'auteur soumet ; un numéro définitif est attribué. 5. La demande rejoint la file d'approbation du niveau correspondant au montant. |
| Alternatives | 3a. Bénéficiaire inéligible → blocage motivé ; l'auteur peut **demander une dérogation** (UC-20) et soumettre en la référençant. 3b. Solde courant inférieur au montant → simple avertissement (le blocage aura lieu à la remise). |
| Postconditions | Opération *Soumise* ; aucun effet sur le solde |
| Règles | RG-13, RG-25, RG-26, RG-70 à RG-73, A-09 |

### UC-15 — Approuver une opération

| Rubrique | Contenu |
|---|---|
| Acteurs | Approbateur (N1, N2, N3) |
| Préconditions | Opération *Soumise* ; décideur ≠ auteur |
| Scénario nominal | 1. L'approbateur consulte l'opération, les pièces et, pour une avance, la situation du bénéficiaire (encours, avances ouvertes). 2. Il approuve un montant **≤ montant demandé** et **≤ son plafond**. 3. L'opération passe *Approuvée* ; l'engagement apparaît au tableau de bord. |
| Alternatives | 2a. Montant au-delà de son plafond → l'approbation est transmise au niveau supérieur. 2b. Rejet avec motif. 2c. Renvoi pour correction. 1a. Pour une avance, l'éligibilité est **recontrôlée**. |
| Postconditions | Une *Décision* est enregistrée ; aucune écriture |

### UC-17 — Remettre les fonds (remise totale ou partielle)

| Rubrique | Contenu |
|---|---|
| Acteurs | CAI ; bénéficiaire ; système |
| Préconditions | Opération *Approuvée*, non expirée ; journée du jour ouverte |
| Scénario nominal | 1. Le caissier ouvre l'opération et saisit le **montant remis** (par défaut, le montant approuvé). 2. Le système contrôle : montant remis ≤ approuvé ; pour DEP, égalité ; pour une avance, éligibilité (troisième contrôle) ; **solde − montant remis ≥ 0**. 3. Le bénéficiaire signe (sur l'autorisation imprimée ou par confirmation). 4. Le caissier confirme « **Fonds remis** ». 5. Le système crée **une** écriture (DEP/SOD/AVA/RBF) du montant remis, dans une transaction unique avec verrou sur la caisse. 6. Pour une avance : création de l'*Avance* avec A = montant remis et l'échéance. |
| Alternatives | 1a. Montant remis < approuvé → **motif obligatoire** ; le reste est **libéré définitivement** (D-20). 2a. Solde insuffisant → **refus** ; le caissier peut proposer une remise partielle ≤ solde ou attendre un approvisionnement. 2b. Avance devenue inéligible depuis l'approbation → refus, sauf dérogation valide. 4a. Double validation (double clic, coupure réseau) → l'idempotence garantit une seule écriture. |
| Postconditions | Opération *Comptabilisée* ; solde diminué du montant remis ; journée marquée « avec mouvement » |
| Règles | D-11, D-16, D-20, INV-01 à INV-05, INV-12 |

### UC-20 / UC-21 — Dérogation

| Rubrique | Contenu |
|---|---|
| Acteurs | Demandeur (CAI, N1) ; approbateur N2/N3 |
| Scénario | 1. Une demande d'avance est bloquée (avance échue ou plafond d'encours dépassé). 2. Une dérogation est demandée : type, opération ciblée, motif. 3. Un N2/N3, distinct du demandeur, l'accorde (avec une durée de validité) ou la refuse. 4. La dérogation est **consommée** à la remise de l'opération ciblée. |
| Règles | Une dérogation = une opération ; jamais pour le solde négatif ; rapport dédié (R-13) |

### UC-22 / UC-23 — Régulariser une avance

| Rubrique | Contenu |
|---|---|
| Acteurs | CAI (dépôt), bénéficiaire, N1+ (validation) |
| Préconditions | Avance *Remise*, *En régularisation*, *Échue* ou *En litige* |
| Scénario nominal | 1. Le caissier crée un dépôt ; il numérise et saisit chaque justificatif (fournisseur, n°, date, montant, catégorie). 2. Le système calcule le solde provisoire de l'avance. 3. Si le bénéficiaire rend des espèces, le caissier enregistre une **restitution liée** (UC-18) : contrôle R ≤ solde, écriture **RES**, reçu imprimé. 4. Si J > A, le système propose un **complément** : remboursement de frais lié, soumis à approbation, puis remise (UC-17) → écriture **RBF**. 5. Lorsque le solde vaut 0, l'avance passe *À valider*. 6. Un approbateur valide (→ *Régularisée*) ou refuse (→ *En régularisation*, motif). |
| Alternatives | 1a. Justificatif déjà utilisé (même empreinte, même n° de facture fournisseur) → alerte bloquante. 6a. Justificatif refusé → J diminue ; le solde redevient positif. |
| Garantie | Les justificatifs **n'écrivent jamais** au journal (D-07) |

### UC-24 — Mettre une avance en litige

| Rubrique | Contenu |
|---|---|
| Acteurs | N2+ |
| Préconditions | Avance *Échue* |
| Scénario | Décision motivée → *En litige*. Aucune écriture. L'avance reste dans l'encours et bloque toute nouvelle avance du bénéficiaire (sauf dérogation). |
| Sortie | Uniquement par justificatifs ou restitution en espèces (D-21). Une procédure externe (retenue sur salaire) se mentionne par une **note** (UC-25), sans changement d'état. |

### UC-30 / UC-31 — Annuler une opération

| Rubrique | Contenu |
|---|---|
| Acteurs | Demandeur (CAI, N1) ; valideur N1+ ≠ demandeur |
| Préconditions | Opération *Comptabilisée*, non déjà annulée |
| Scénario nominal | 1. Demande d'annulation avec motif. 2. Le système contrôle : a) pour une **avance** : R = 0, C = 0, aucun justificatif actif, aucun dépôt en attente (A-01) ; b) pour une **entrée** (APP, RES, ECE) : solde − montant ≥ 0. 3. Validation par un tiers. 4. Écriture **ANN** du montant comptabilisé d'origine, datée du jour. 5. L'opération passe *Annulée*. |
| Alternatives | 2a. Avance avec régularisations → refus et liste des éléments à annuler ou détacher d'abord. 2b. Solde insuffisant → refus ; un approvisionnement préalable est nécessaire. |
| Correction | Si l'annulation corrige une erreur, une nouvelle opération est saisie et liée (RG-34) |

### UC-40 — Comptage et clôture quotidienne

| Rubrique | Contenu |
|---|---|
| Acteurs | CAI ; témoin facultatif |
| Préconditions | Journée avec au moins un mouvement (D-19) ; aucune opération en cours de remise |
| Scénario nominal | 1. Le caissier lance la clôture ; le système **fige le solde théorique**. 2. Saisie du billetage (quantité par valeur faciale) → total physique. 3. Calcul : écart brut, écart reporté, **écart nouveau**. 4. Si écart nouveau = 0 et aucun écart antérieur ouvert sur la journée → **clôture définitive** directe (S-15). 5. PV de clôture généré. |
| Alternatives | 4a. Écart nouveau ≠ 0 → création d'un *Écart* (Constaté), explication initiale du caissier, **clôture provisoire avec réserve** (D-09) ; la journée suivante peut s'ouvrir. |
| Postconditions | Journée close (provisoire ou définitive) : aucune opération ne peut plus y être datée |

### UC-41 — Traiter un écart

| Rubrique | Contenu |
|---|---|
| Acteurs | CAI (constat, explication) ; N2/N3 (investigation, décision) ; CTL (investigateur possible) |
| Scénario nominal | 1. Le caissier rédige l'explication. 2. Un N2+ décide d'une **investigation** ou passe directement à la décision. 3. L'investigateur consigne constats et conclusions. 4. Une décision est proposée, puis prise par un N2+ (N3 au-delà du seuil), distinct du constatant. 5. Exécution : **ECM/ECE** datée du jour (S-13), **ou** opération oubliée/erronée traitée normalement → écart *Résolu sans écriture*. 6. Les journées concernées peuvent passer en clôture définitive (dans l'ordre chronologique). |
| Garanties | Aucun manquant n'est imputé automatiquement au caissier (D-15) ; une responsabilité retenue se traduit au plus par une **restitution** volontaire en espèces, la retenue sur salaire restant externe |

### UC-43 — Clôture périodique

| Rubrique | Contenu |
|---|---|
| Acteurs | CAI (préparation) ; N2 (validation) |
| Préconditions | Toutes les journées avec mouvement de la période sont closes |
| Scénario | 1. Consolidation des journées : solde d'ouverture, entrées, sorties, solde de clôture, écarts et leur traitement, avances ouvertes, engagements. 2. Comptage facultatif (A-04). 3. Provisoire tant qu'une journée n'est pas définitive ; **définitive** une fois toutes les journées définitives et après validation N2. |

### UC-44 — Passation de caisse

| Rubrique | Contenu |
|---|---|
| Acteurs | Caissier sortant, caissier entrant, N1+ |
| Scénario | 1. Comptage contradictoire. 2. Écart éventuel → UC-41. 3. PV signé par les deux caissiers et le N1+. 4. Transfert du profil CAI actif (avec date d'effet). |

---

## 3. Diagrammes de séquence

### 3.1 Remise partielle d'une avance (UC-17)

```mermaid
sequenceDiagram
  actor CAI as Caissier
  participant M05 as M05 Autorisations
  participant M17 as M17 Avances
  participant M08 as M08 Journal
  participant M14 as M14 Historique

  CAI->>M05: Fonds remis (approuvé 100 000, remis 80 000, motif)
  M05->>M17: Éligibilité du bénéficiaire ?
  M17-->>M05: Éligible (ou dérogation n° D valide)
  M05->>M08: Comptabiliser AVA 80 000 (clé d'idempotence)
  Note over M08: Transaction + verrou caisse<br/>unicité · journée ouverte · solde − 80 000 ≥ 0
  M08-->>M05: Écriture n° E créée
  M08-)M17: Événement « avance remise » (A = 80 000)
  M17->>M17: Créer l'avance, échéance, encours
  M05-)M14: Remise, 20 000 libérés, signature
```

### 3.2 Régularisation avec reliquat (UC-22)

```mermaid
sequenceDiagram
  actor CAI as Caissier
  participant M17 as M17 Avances
  participant M06 as M06a Restitutions
  participant M08 as M08 Journal
  actor N1 as Approbateur

  CAI->>M17: Dépôt : justificatifs 70 000
  M17->>M17: J = 70 000 → solde 10 000 (aucune écriture)
  CAI->>M06: Restitution liée de 10 000
  M06->>M17: 10 000 ≤ solde de l'avance ?
  M17-->>M06: Oui
  M06->>M08: Comptabiliser RES +10 000
  M08-->>M06: Écriture créée
  M08-)M17: Événement « restitution comptabilisée »
  M17->>M17: Solde = 0 → À valider
  N1->>M17: Valider la régularisation
  M17->>M17: Régularisée
```

### 3.3 Clôture quotidienne avec écart (UC-40, UC-41)

```mermaid
sequenceDiagram
  actor CAI as Caissier
  participant M10 as M10 Clôtures
  participant M08 as M08 Journal
  participant M07 as M07 Décisions
  actor N2 as Responsable financier

  CAI->>M10: Lancer la clôture du jour J
  M10->>M08: Solde théorique figé
  CAI->>M10: Billetage → physique
  M10->>M10: Écart nouveau = −5 000 → Écart constaté
  CAI->>M10: Explication
  M10->>M10: Clôture J provisoire avec réserve
  Note over M10: J+1 s'ouvre ; à J+1, l'écart reporté (−5 000) est déduit
  N2->>M07: Investigation, puis décision « perte de caisse »
  M07->>M10: Décision validée
  M10->>M08: Comptabiliser ECM −5 000 (daté du jour)
  M10->>M10: Écart régularisé → J définitive, puis J+1…
```

### 3.4 Annulation d'une avance (UC-30, UC-31)

```mermaid
sequenceDiagram
  actor CAI as Demandeur
  participant M09 as M09 Annulations
  participant M17 as M17 Avances
  participant M08 as M08 Journal
  actor N1 as Valideur

  CAI->>M09: Annuler l'avance n° Z (motif)
  M09->>M17: Annulable ?
  alt Régularisations présentes
    M17-->>M09: Non : RES n° …, 3 justificatifs actifs
    M09-->>CAI: Refus + éléments à traiter d'abord
  else Aucune régularisation
    M17-->>M09: Oui
    N1->>M09: Valider
    M09->>M08: Comptabiliser ANN +A (daté du jour)
    M08-)M17: Avance annulée
  end
```

---

## 4. Points à valider

| # | Point | Proposition |
|---|---|---|
| V-03-01 | La signature du bénéficiaire à la remise : papier (autorisation imprimée) ou confirmation dans le logiciel | Papier au départ ; confirmation électronique en évolution |
| V-03-02 | Une remise est impossible tant qu'une clôture du jour est en cours | Oui |
| V-03-03 | Approbation par défaut transmise au niveau supérieur si l'approbateur est absent depuis N jours | Non ; on passe par la délégation explicite |
| V-03-04 | Comptage inopiné (contrôle surprise) par N2/CTL, hors clôture | Oui ; un écart constaté suit la même procédure |
