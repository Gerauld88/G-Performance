# 05 — Documents imprimés et catalogue des rapports

| Élément | Valeur |
|---|---|
| Version | 0.1 — Étape 2 |
| Références | `01-architecture-initiale.md` v0.4 · docs 02 à 04 |
| Statut | **Proposition à valider** — spécification du **contenu**, sans maquette graphique |

---

## 1. Règles communes à tous les documents imprimés

| # | Règle |
|---|---|
| DOC-01 | En-tête : raison sociale, logo, sigle, adresse, identifiants légaux de l'entreprise ; libellé de la caisse |
| DOC-02 | Titre, **numéro unique** (`TYPE-AAAA-NNNNNN`), date et heure d'édition |
| DOC-03 | Montants en FCFA entiers, **en chiffres et en lettres** pour les pièces de mouvement |
| DOC-04 | **QR code** de vérification (numéro + empreinte), permettant de consulter le statut réel de la pièce (UC-53) |
| DOC-05 | Une réimpression porte la mention **« DUPLICATA n° X »**, la date et l'utilisateur ; l'original ne s'imprime qu'une fois |
| DOC-06 | Pied de page : utilisateur éditeur, page x/y, mention « Document généré par le logiciel — toute surcharge le rend nul » |
| DOC-07 | Une pièce dont l'opération est **annulée** est réimprimée avec le filigrane **« ANNULÉ »** et la référence de l'écriture d'annulation |
| DOC-08 | Le PDF généré est conservé et son empreinte est enregistrée (M11) |
| DOC-09 | Langue : français (A-13) |

---

## 2. Documents

### DOC-A — Autorisation de sortie d'argent (`AS`)

| Rubrique | Contenu |
|---|---|
| Quand | Après l'approbation, avant la remise |
| Catégorie | Bandeau très visible : **SORTIE DÉFINITIVE** ou **AVANCE À RÉGULARISER** |
| Bénéficiaire | Nom, matricule/identifiant, service |
| Objet | Motif, catégorie de dépense |
| Montants | Montant approuvé (chiffres et lettres) ; zone **« Montant effectivement remis »** à compléter, en chiffres et en lettres |
| Avance | Échéance de régularisation ; rappel des obligations (justificatifs, restitution du reliquat) |
| Circuit | Auteur, date ; approbateur(s), niveau, date |
| Signatures | Approbateur · Caissier · **Bénéficiaire (« reçu la somme de… »)** |
| Après remise | Une réédition fait apparaître le montant remis, la date de remise et le n° d'écriture |

### DOC-B — Reçu de restitution en caisse (`RC`)

| Rubrique | Contenu |
|---|---|
| Quand | À la réception effective |
| Contenu | Personne qui restitue, montant (chiffres et lettres), motif ; **avance liée** et solde de l'avance après restitution, le cas échéant ; n° d'écriture |
| Signatures | Caissier · Personne qui restitue |

### DOC-C — Pièce de remboursement de frais (`RF`)

| Rubrique | Contenu |
|---|---|
| Contenu | Bénéficiaire, liste des justificatifs (fournisseur, n°, date, montant), total, montant approuvé, montant remis, avance liée (cas du complément) |
| Signatures | Approbateur · Caissier · Bénéficiaire |

### DOC-D — Bon de dépense justifiée (`DJ`)

| Rubrique | Contenu |
|---|---|
| Contenu | Fournisseur, référence du justificatif, montant, catégorie, approbateur, n° d'écriture |
| Usage | Pièce interne agrafée au justificatif original |

### DOC-E — Bon d'approvisionnement (`AP`)

| Rubrique | Contenu |
|---|---|
| Contenu | Provenance (banque, direction…), référence (chèque, retrait), montant, caissier qui reçoit, confirmateur |
| Signatures | Remettant · Caissier · Confirmateur |

### DOC-F — Fiche d'avance et relance

| Rubrique | Contenu |
|---|---|
| Contenu | Montant avancé, échéance, dépôts successifs, justificatifs acceptés, reliquats, compléments, **solde restant**, statut (dont *Échue*, *En litige*), notes |
| Usage | Remise au bénéficiaire lors d'une relance ; pièce d'un dossier de litige |

### DOC-G — Procès-verbal d'écart de caisse (`PE`)

| Rubrique | Contenu |
|---|---|
| Contenu | Date et heure du comptage ; billetage détaillé ; solde théorique ; total physique ; écart brut, écart reporté, **écart nouveau** ; explication du caissier ; investigation (investigateur, constats, conclusions) ; **décision** (nature, décideur, niveau, date) ; exécution (n° d'écriture ECM/ECE ou opérations correctives) |
| Mention | « Le présent écart ne constitue pas, en soi, une dette du caissier » (D-15) |
| Signatures | Caissier · Investigateur · Décideur |

### DOC-H — Procès-verbal de clôture quotidienne (`CQ`)

| Rubrique | Contenu |
|---|---|
| Statut | Bandeau **PROVISOIRE — AVEC RÉSERVE** ou **DÉFINITIVE** |
| Contenu | Période couverte (depuis la dernière clôture, D-19) ; solde d'ouverture ; liste et total des entrées et des sorties ; solde théorique ; billetage ; solde physique ; écart et référence du PV d'écart ; **engagements** (approuvés non remis) ; **avances ouvertes**, échues, en litige |
| Réserves | Texte des réserves (clôture provisoire) |
| Signatures | Caissier · Témoin (facultatif) · Valideur (définitive avec écart) |

### DOC-I — Procès-verbal de clôture périodique (`CP`)

| Rubrique | Contenu |
|---|---|
| Contenu | Période ; synthèse par journée ; totaux par type d'opération et par catégorie ; écarts de la période et leur traitement ; avances (ouvertes en début, accordées, régularisées, ouvertes en fin) ; dérogations accordées ; annulations ; comptage facultatif |
| Signatures | Caissier · N2 |

### DOC-J — Procès-verbal de passation de caisse (`PC`)

| Rubrique | Contenu |
|---|---|
| Contenu | Caissiers sortant et entrant ; date d'effet ; solde théorique ; billetage contradictoire ; écart éventuel ; avances ouvertes et engagements transmis ; pièces en attente ; réserves |
| Signatures | Caissier sortant · Caissier entrant · N1+ |

### DOC-K — Procès-verbal de reprise d'ouverture (`PO`)

| Rubrique | Contenu |
|---|---|
| Contenu | Solde de l'ancien fichier Excel ; comptage physique ; écart de reprise et son explication ; montant de l'écriture OUV ; avances en cours reprises (🟡 V-05-03) |
| Signatures | Caissier · N3 |

---

## 3. Catalogue des rapports

Formats : **E** écran · **P** PDF · **X** Excel. Filtres communs : période, caisse, statut, tiers, catégorie, utilisateur.

### 3.1 Journal et soldes

| Code | Rapport | Contenu | Formats | Profils |
|---|---|---|---|---|
| RP-01 | **Journal de caisse** | Écritures chronologiques : n°, date de comptabilisation, date de l'événement, type, pièce, tiers, libellé, entrée, sortie, solde après, utilisateur | E P X | CAI, N2, N3, CTL, CPT |
| RP-02 | Brouillard de caisse du jour | Mouvements du jour, totaux, solde | E P | CAI, N1+ |
| RP-03 | **Flux de caisse** | Entrées et sorties par type d'écriture, sur une période | E P X | N2, N3, CTL, CPT |
| RP-04 | Situation de caisse | Solde théorique, engagements, solde disponible après engagements, dernier comptage | E P | CAI, N1+ |

### 3.2 Analyse des dépenses

| Code | Rapport | Contenu | Formats | Profils |
|---|---|---|---|---|
| RP-10 | **Dépenses par nature** | DEP + SOD + RBF + justificatifs d'avances acceptés, par catégorie et compte. **Exclut** les avances non justifiées | E P X | N2, N3, CTL, CPT |
| RP-11 | Dépenses par bénéficiaire / fournisseur | Totaux et détail | E P X | N2, N3, CTL |
| RP-12 | Remboursements de frais | Liste, délais entre la dépense et la demande | E X | N2, CTL |
| RP-13 | **Remises partielles** | Approuvé, remis, libéré, motif | E X | N2, CTL |

### 3.3 Avances

| Code | Rapport | Contenu | Formats | Profils |
|---|---|---|---|---|
| RP-20 | **Avances en cours** | Par bénéficiaire : A, J, R, C, solde, échéance, statut | E P X | CAI, N1+, CTL |
| RP-21 | **Balance âgée des avances** | Soldes par tranche de retard (non échues, 0–15 j, 16–30 j, > 30 j) | E P X | N2, N3, CTL |
| RP-22 | **Avances en litige** | Date de mise en litige, décideur, solde, notes (procédures externes) | E P X | N2, N3, CTL |
| RP-23 | Encours par bénéficiaire | Encours, plafond, taux d'utilisation | E X | N1+, CTL |
| RP-24 | Régularisations de la période | Dépôts, justificatifs acceptés et refusés, reliquats, compléments | E X | N2, CTL, CPT |
| RP-25 | Historique des relances | Relances, escalades | E X | N2, CTL |

### 3.4 Contrôle

| Code | Rapport | Contenu | Formats | Profils |
|---|---|---|---|---|
| RP-30 | **Écarts de caisse** | Constat, explication, investigation, décision, exécution, délais | E P X | N2, N3, CTL |
| RP-31 | Clôtures | Journées closes provisoires / définitives, réserves, ancienneté des réserves | E P | N2, N3, CTL |
| RP-32 | **Annulations** | Opération d'origine, motif, demandeur, valideur, délai entre comptabilisation et annulation | E P X | N2, N3, CTL |
| RP-33 | **Dérogations** | Type, bénéficiaire, demandeur, approbateur, motif, consommation | E P X | N2, N3, CTL |
| RP-34 | Opérations rejetées, expirées, abandonnées | Volumes et motifs | E X | N2, CTL |
| RP-35 | Alertes de doublon de justificatifs | Empreintes ou références identiques | E X | N2, CTL |
| RP-36 | Approbations par décideur | Nombre, montants, dépassements transmis | E X | N3, CTL |
| RP-37 | Contrôle d'intégrité du journal | Résultat du chaînage, continuité des numéros | E P | CTL, N3 |

### 3.5 Audit et comptabilité

| Code | Rapport | Contenu | Formats | Profils |
|---|---|---|---|---|
| RP-40 | Ligne de vie d'un objet | Tous les événements d'une opération, avance, écart ou clôture | E P | N1+, CTL |
| RP-41 | Journal des actions | Actions par utilisateur et par période | E X | CTL |
| RP-42 | Journal des connexions | Connexions, échecs, origine | E X | CTL, ADM |
| RP-43 | **Export comptable** | Écritures avec comptes (571 et comptes de charges ou de tiers), libellé, pièce ; format Excel (A-10) | X | CPT, N2 |

---

## 4. Tableau de bord (M13) — indicateurs

| Indicateur | Définition | Alerte |
|---|---|---|
| Solde théorique | Somme du journal | Seuil bas paramétrable → besoin d'approvisionnement |
| Engagements | Approuvé non remis | — |
| Solde disponible après engagements | Solde − engagements | < 0 → alerte (les remises seront bloquées) |
| Entrées / sorties du jour et du mois | — | — |
| Avances en cours / échues / en litige | Nombre et montant | Échues > 0 |
| Écarts en cours de traitement | Nombre, montant, ancienneté | Ancienneté > paramètre |
| Journées en clôture provisoire | Nombre, ancienneté | > 3 jours |
| Actions en attente (selon le profil) | Approbations, validations, dérogations, décisions | — |
| Dernier comptage | Date, résultat | Journée avec mouvement non close |

---

## 5. Points à valider

| # | Point | Proposition |
|---|---|---|
| V-05-01 | Montant en lettres sur toutes les pièces de mouvement | Oui |
| V-05-02 | Cachet de l'entreprise exigé sur l'autorisation de sortie | Zone prévue, facultative |
| V-05-03 | Reprise des avances déjà en cours dans Excel : chaque avance reprise avec son solde, sans écriture (l'argent est déjà sorti, donc déjà absent du comptage d'ouverture) | Oui |
| V-05-04 | Tranches de la balance âgée | 0–15 / 16–30 / > 30 jours |
