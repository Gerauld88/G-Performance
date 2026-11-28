# 08 — Journal de caisse et moteur de comptabilisation (M08)

| Élément | Valeur |
|---|---|
| Version | 0.1 — Phase de conception détaillée |
| Références | `01-architecture-initiale.md` v0.4 · `06-modele-donnees-logique.md` (tables `ecriture_journal`, `etat_caisse`, `demande_comptabilisation`, `journee_caisse`) · `07-cycles-de-vie.md` |
| Statut | **Proposition à valider** |

---

## 1. Règles impératives

| # | Règle | Origine |
|---|---|---|
| J-01 | Le journal ne contient **que les mouvements réels d'espèces** | D-07 |
| J-02 | Il est alimenté **exclusivement** par M08 | Doc 01 § 8.1 |
| J-03 | Aucune écriture comptabilisée n'est **modifiée ni supprimée** | D-00e |
| J-04 | **Une écriture par remise ou réception effective** ; une seule remise par opération | D-03, D-20 |
| J-05 | Le montant de l'écriture est le montant **réellement** remis ou reçu | D-16 |
| J-06 | Aucune écriture ne rend le solde **négatif**, sans exception | D-11 |
| J-07 | Une erreur se corrige par **contre-passation** (ANN) | D-00c |
| J-08 | Écritures datées du **jour de leur comptabilisation**, dans une journée ouverte | S-13, AJ-08 |

---

## 2. Sources autorisées de comptabilisation

M08 n'accepte que **trois** types de demandes. Il n'existe aucune autre voie d'entrée.

| Type de source | Déclencheur humain | Écritures possibles | Module appelant |
|---|---|---|---|
| **OPERATION** | CAI/CAS : « Fonds remis » / « Fonds reçus » (T-11, T-R3) ; N3 : validation de la reprise (OUV) | OUV, APP, DEP, SOD, AVA, RES, RBF | M03, M04, M05, M06, M16 |
| **ANNULATION** | Valideur : validation d'une demande d'annulation (T-A04) | ANN | M09 |
| **ECART** | Décideur ou caissier : exécution d'une décision d'écart (T-E08) | ECM, ECE | M10 |

> **Il n'existe aucun type d'écriture** pour un justificatif, une approbation, un dépôt documentaire, une dérogation, un litige, une note ou une clôture. Ces événements ne peuvent donc pas, par construction, produire une écriture.

---

## 3. Règles de comptabilisation par type

| Type | Source | Statut requis de la source | Montant de l'écriture | Sens | Contrôles propres | Effets dans la même transaction |
|---|---|---|---|---|---|---|
| **OUV** | Opération OUV | Validée N3 | Montant du comptage initial | + | Aucune écriture existante (n° 1) ; une seule OUV par caisse | Opération → COMPTABILISEE ; avances reprises créées (sans écriture, V-05-03) |
| **APP** | Opération APP | APPROUVEE (confirmée) | = montant approuvé | + | — | Opération → COMPTABILISEE |
| **DEP** | Opération DEP | APPROUVEE | = montant approuvé | − | Justificatif actif | Opération → COMPTABILISEE |
| **SOD** | Opération AUT/DEFINITIVE | APPROUVEE | Montant remis (≤ approuvé) | − | Motif si partiel | Opération → COMPTABILISEE ; non-remis libéré |
| **AVA** | Opération AUT/AVANCE | APPROUVEE | Montant remis (≤ approuvé) | − | Éligibilité n° 3 ; dérogations valides | Opération → COMPTABILISEE ; **avance créée (A = montant remis)** ; dérogations → CONSOMMEE |
| **RES** | Opération RES | BROUILLON | = montant saisi | + | Si liée : montant ≤ solde de l'avance ; avance non REGULARISEE ni ANNULEE | Opération → COMPTABILISEE ; numéro RC ; statut de l'avance recalculé |
| **RBF** | Opération RBF | APPROUVEE | Montant remis (≤ approuvé) | − | Si complément : montant ≤ J − A − C | Opération → COMPTABILISEE ; avance recalculée si liée |
| **ECM** | Écart MANQUANT | DECIDE | Montant à régulariser | − | Montant > 0 | Écart → REGULARISE |
| **ECE** | Écart EXCEDENT | DECIDE | Montant à régulariser | + | Montant > 0 | Écart → REGULARISE |
| **ANN** | Demande d'annulation | DEMANDEE et validation en cours | = montant de l'écriture cible | Inverse de la cible | Cible ≠ ANN ; pas déjà annulée ; pré-contrôle avance (§ 5) ; Q-43 | Demande → VALIDEE ; objet d'origine → ANNULEE ; avance → ANNULEE si cible AVA ; écart → DECISION_PROPOSEE si cible ECM/ECE |

---

## 4. Algorithme de comptabilisation

Toutes les étapes 3 à 12 se déroulent dans **une seule transaction**. En cas d'échec à n'importe quelle étape, **rien n'est écrit** (ni écriture, ni changement de statut, ni numéro consommé).

```mermaid
flowchart TB
  A["1. Réception de la demande<br/>clé d'idempotence, source, montant, utilisateur"] --> B{"2. Clé déjà connue ?"}
  B -- oui --> B1["Renvoyer le résultat déjà obtenu<br/>(aucune nouvelle écriture)"]
  B -- non --> C["3. Ouvrir la transaction"]
  C --> D["4. Verrouiller etat_caisse<br/>(verrou exclusif : sérialise toutes les écritures)"]
  D --> E["5. Contrôles généraux<br/>caisse ACTIVE · intégrité OK · journée du jour OUVERTE ou à créer"]
  E --> F["6. Verrouiller la source<br/>(opération, demande d'annulation ou écart) et vérifier sa version"]
  F --> G["7. Contrôler le statut de la source<br/>et l'absence d'écriture existante"]
  G --> H["8. Contrôles propres au type<br/>(§ 3 : montant, éligibilité, pré-contrôles)"]
  H --> I["9. Calculer solde_apres<br/>refuser si solde_apres < 0"]
  I --> J["10. Numéro = dernier + 1<br/>empreinte = SHA-256(empreinte précédente ‖ contenu)"]
  J --> K["11. Insérer l'écriture<br/>mettre à jour etat_caisse"]
  K --> L["12. Effets liés dans la même transaction<br/>statuts, avance, dérogations, journée « avec mouvement », historique"]
  L --> M["13. Valider la transaction"]
  M --> N["14. Enregistrer demande_comptabilisation ACCEPTEE<br/>notifications, génération des PDF"]
  E -. échec .-> R["Annuler la transaction<br/>et tracer le refus (code)"]
  G -. échec .-> R
  H -. échec .-> R
  I -. échec .-> R
```

**Précisions** :

- **Étape 2** : la clé d'idempotence est générée par l'interface **au moment où l'écran d'exécution s'ouvre** et réutilisée en cas de nouvelle tentative. Deux clics, une coupure réseau ou un rechargement produisent la même clé, donc **une seule** écriture.
- **Étape 4** : le verrou exclusif sur la ligne `etat_caisse` garantit que deux remises simultanées sont traitées **l'une après l'autre** ; la seconde voit le solde diminué par la première (R-06).
- **Étape 5** : la journée du jour est créée si elle n'existe pas (D-19) ; si elle est close (même provisoirement) ou si une clôture est EN_COURS, refus `JOURNEE_CLOSE` (AJ-08, V-03-02).
- **Étape 12** : l'avance d'une AVA est créée **ici** (AJ-05) ; il ne peut donc exister ni remise d'avance sans avance, ni avance sans remise.
- **Étape 14** : `demande_comptabilisation` est insérée **dans la transaction** pour une acceptation (elle porte la contrainte d'unicité de la clé) ; un refus est enregistré dans une transaction séparée, après l'annulation.

### 4.1 Contenu canonique servant à l'empreinte

Concaténation normalisée de : n° · caisse · type · sens · montant · solde avant · solde après · date de comptabilisation · date de l'événement · horodatage · identifiant de la source · identifiant de l'écriture annulée · utilisateur · tiers · libellé. Le format exact (ordre, séparateurs, encodage) sera fixé en développement et **figé à vie** : toute modification casserait la vérification du chaînage.

---

## 5. Pré-contrôle de l'annulation d'une avance (A-01)

L'annulation de l'écriture AVA est refusée si l'un des éléments suivants existe :

| Élément rattaché à l'avance | Pourquoi | Action préalable |
|---|---|---|
| RES liée COMPTABILISEE | L'annulation de l'AVA (+A) s'ajouterait au reliquat (+R) déjà en caisse : **solde fictivement majoré de R** | Annuler la RES |
| RBF lié COMPTABILISE | Le complément (−C) resterait sans avance | Annuler le RBF |
| Ligne de justificatif PROPOSEE / ACCEPTEE | Justificatifs rattachés à une avance inexistante | Détacher (motif) |
| Dépôt DEPOSE | Régularisation en cours | Retirer le dépôt |

Après ces actions, l'annulation (ANN +A) ramène la caisse à l'état exact d'avant la remise.

---

## 6. Mécanismes contre la double comptabilisation

Neuf barrières indépendantes. Chacune suffirait à bloquer certains scénarios ; ensemble, elles couvrent tous ceux qui sont identifiés.

| # | Barrière | Niveau | Ce qu'elle empêche |
|---|---|---|---|
| B-01 | **Conception métier** : l'autorisation **est** l'opération de sortie (S-02) ; les justificatifs d'avance n'ont **aucun type d'écriture** | Métier | Saisir une dépense en plus d'une autorisation ; comptabiliser les justificatifs d'une avance |
| B-02 | **Interface** : bouton désactivé après le premier clic, confirmation récapitulative (montant en chiffres et en lettres) | Interface | Double clic, validation par erreur |
| B-03 | **Clé d'idempotence** unique (`demande_comptabilisation.cle_idempotence`) | Application + base | Nouvelle tentative réseau, rechargement de page, double envoi |
| B-04 | **Automate d'états** : seule la transition APPROUVEE → COMPTABILISEE (BROUILLON → COMPTABILISEE pour RES) déclenche M08 ; contrôle de la version de la source | Application | Exécuter une opération déjà comptabilisée, rejetée ou expirée |
| B-05 | **Contraintes d'unicité** : `ecriture_journal.operation_id`, `ecart_id`, `demande_annulation_id`, `ecriture_annulee_id`, `demande_comptabilisation_id` ; `avance.operation_origine_id` ; UQ◐ sur les demandes d'annulation actives | Base | Toute seconde écriture pour une même source, même en cas de défaut applicatif |
| B-06 | **Verrou exclusif** sur `etat_caisse` + verrou sur la source | Base | Deux transactions concurrentes qui comptabiliseraient la même source |
| B-07 | **Droits de base de données** : seul le rôle M08 peut insérer dans le journal ; déclencheurs refusant modification et suppression | Base | Insertion directe hors M08, modification a posteriori |
| B-08 | **Une seule remise** par opération : `montant_execute` renseignable une seule fois (D-20, OP-07) | Application + base | Remises successives sur une même autorisation |
| B-09 | **Contrôle quotidien** (§ 7) : une source n'a pas plus d'une écriture ; cohérence opération ↔ écriture ; Σ journal = `etat_caisse` | Supervision | Détection a posteriori de toute anomalie résiduelle |

---

## 7. Contrôles d'intégrité planifiés

Exécutés chaque jour et à la demande du CTL (rapport RP-37).

| # | Contrôle | Anomalie bloquante |
|---|---|---|
| CI-01 | Continuité des numéros (1 … n sans trou ni doublon) | Oui |
| CI-02 | Chaînage : chaque empreinte recalculée = empreinte stockée ; empreinte précédente = empreinte de n−1 | Oui |
| CI-03 | Pour chaque écriture : solde_apres = solde_avant ± montant ; solde_avant(n) = solde_apres(n−1) | Oui |
| CI-04 | Σ journal = `etat_caisse.solde_courant` ; dernier n° = `dernier_numero_ecriture` | Oui |
| CI-05 | Chaque opération COMPTABILISEE ou ANNULEE a exactement une écriture de comptabilisation ; chaque opération ANNULEE a exactement une ANN | Oui |
| CI-06 | Chaque avance (origine REMISE) correspond à une écriture AVA de même montant | Oui |
| CI-07 | Aucune écriture datée d'une journée close après l'heure de sa clôture | Oui |
| CI-08 | Chaque ANN est l'inverse exact de sa cible | Oui |
| CI-09 | Les justificatifs ne sont pas utilisés plusieurs fois (empreinte) | Non (alerte) |

**En cas d'anomalie bloquante** : alerte immédiate à N3 et CTL ; **suspension des comptabilisations** (code `INTEGRITE_SUSPENDUE`) jusqu'à l'analyse ; levée de la suspension par une décision N3 tracée. Les consultations et les rapports restent disponibles.

---

## 8. Exemples de journal

### 8.1 Avance avec remise partielle, régularisation et reliquat

Solde initial : 500 000.

| N° | Type | Pièce | Libellé | Entrée | Sortie | Solde |
|--:|---|---|---|--:|--:|--:|
| 41 | AVA | AS-2026-000120 | Avance mission — K. Traoré (approuvé 100 000, remis 80 000) | | 80 000 | 420 000 |
| 42 | DEP | DJ-2026-000311 | Fournitures de bureau | | 15 000 | 405 000 |
| 43 | RES | RC-2026-000045 | Reliquat avance AS-2026-000120 | 10 000 | | 415 000 |

Justificatifs déposés pour 70 000 : **aucune écriture**. Solde de l'avance = 80 000 − 70 000 − 10 000 = 0, puis validation → REGULARISEE. Les 20 000 non remis n'ont **jamais** été comptabilisés.

### 8.2 Annulation d'une dépense saisie par erreur

| N° | Type | Pièce | Libellé | Entrée | Sortie | Solde |
|--:|---|---|---|--:|--:|--:|
| 44 | DEP | DJ-2026-000312 | Réparation climatiseur | | 45 000 | 370 000 |
| 45 | ANN | AN-2026-000007 | Annulation de l'écriture 44 — doublon de DJ-2026-000298 | 45 000 | | 415 000 |

L'écriture 44 reste visible ; l'opération DJ-2026-000312 passe ANNULEE.

### 8.3 Régularisation d'un manquant après décision

| N° | Type | Pièce | Libellé | Entrée | Sortie | Solde |
|--:|---|---|---|--:|--:|--:|
| 46 | ECM | EC-2026-000003 | Manquant constaté le 12/11 — décision N2 « perte de caisse » | | 5 000 | 410 000 |

---

## 9. Points à valider

| # | Point | Proposition |
|---|---|---|
| V-08-01 | Suspension des comptabilisations en cas d'anomalie d'intégrité | Oui, levée par N3 |
| V-08-02 | Fréquence du contrôle d'intégrité | Quotidienne + avant chaque clôture |
| V-08-03 | La clé d'idempotence est valable sans limite de durée | Oui (elle fait partie de la trace) |
