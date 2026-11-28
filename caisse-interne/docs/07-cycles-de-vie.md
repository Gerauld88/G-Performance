# 07 — Cycles de vie des objets

| Élément | Valeur |
|---|---|
| Version | 0.1 — Phase de conception détaillée |
| Références | `01-architecture-initiale.md` v0.4 · `06-modele-donnees-logique.md` |
| Statut | **Proposition à valider** |

---

## 1. Conventions

- Chaque transition est **la seule manière** de modifier le statut d'un objet. Toute autre transition est refusée.
- Chaque transition produit un `evenement_historique` (D-06). Celles qui sont des décisions humaines produisent aussi une `decision`.
- La colonne **Journal** indique si la transition crée une écriture ; seules les transitions marquées **✚** passent par M08 (règle d'or, D-07).
- Acteurs : profils du doc 04. « Système » = tâche planifiée ou contrôle automatique.
- Les **gardes** sont des conditions vérifiées dans la même transaction que le changement de statut.

### 1.1 Gardes communes

| Code | Garde |
|---|---|
| G-AUT | L'utilisateur détient la permission requise, via une affectation active ou une délégation |
| G-SEP | Le décideur n'est pas l'auteur, le constatant ou le demandeur (PR-01) |
| G-PLF | Le montant est dans le plafond du profil du décideur ; sinon, seule la transition TRANSMETTRE est possible |
| G-TIE | Le tiers est ACTIF |
| G-JOU | La journée du jour est OUVERTE (ou n'existe pas encore) et la caisse est ACTIVE |
| G-SOL | Solde courant ± montant ≥ 0 (D-11, sans dérogation possible) |
| G-UNI | L'objet n'a pas encore d'écriture (unicité) |
| G-VER | La version fournie correspond à la version en base (verrouillage optimiste) |
| G-INT | Aucune alerte d'intégrité du journal n'est en cours |

---

## 2. Tronc commun des opérations soumises à approbation

S'applique aux types **APP**, **DEP**, **AUT** (définitive et avance), **RBF**.

```mermaid
stateDiagram-v2
  state "BROUILLON" as BR
  state "SOUMISE" as SO
  state "APPROUVEE" as AP
  state "REJETEE" as RJ
  state "ABANDONNEE" as AB
  state "EXPIREE" as EX
  state "COMPTABILISEE" as CO
  state "ANNULEE" as AN
  [*] --> BR : créer
  BR --> BR : modifier
  BR --> AB : abandonner
  BR --> SO : soumettre
  SO --> BR : renvoyer
  SO --> SO : transmettre (niveau supérieur)
  SO --> RJ : rejeter
  SO --> AP : approuver / confirmer
  AP --> RJ : retirer l'approbation
  AP --> EX : expirer (système)
  AP --> CO : exécuter (fonds remis / reçus) ✚
  CO --> AN : annulation validée ✚
```

| # | De | Transition | Vers | Acteur | Gardes | Journal | Effets |
|---|---|---|---|---|---|:-:|---|
| T-01 | — | Créer | BROUILLON | CAI, DEM¹, N1, N2, N3 | G-AUT | — | Référence provisoire |
| T-02 | BROUILLON | Modifier | BROUILLON | Auteur | G-VER | — | Données avant/après historisées |
| T-03 | BROUILLON | Abandonner | ABANDONNEE | Auteur | — | — | Aucun numéro consommé |
| T-04 | BROUILLON | Soumettre | SOUMISE | Auteur | G-TIE ; champs obligatoires ; gardes du type (§ 3 à § 6) | — | **Numéro définitif** attribué ; file d'approbation |
| T-05 | SOUMISE | Renvoyer | BROUILLON | N1+ | G-SEP ; commentaire | — | Le numéro est **conservé** |
| T-06 | SOUMISE | Transmettre | SOUMISE | N1+ | Montant > plafond du décideur | — | La demande passe dans la file du niveau supérieur |
| T-07 | SOUMISE | Rejeter | REJETEE | N1+ | G-SEP ; motif | — | — |
| T-08 | SOUMISE | Approuver | APPROUVEE | N1+ | G-SEP ; G-PLF ; 0 < approuvé ≤ demandé ; gardes du type | — | Engagement ; date d'expiration calculée ; avertissement si le solde est insuffisant (RG-09) |
| T-09 | APPROUVEE | Retirer l'approbation | REJETEE | Approbateur ou niveau supérieur | Motif | — | Engagement libéré |
| T-10 | APPROUVEE | Expirer | EXPIREE | Système | Date d'expiration dépassée | — | Engagement libéré ; notification |
| T-11 | APPROUVEE | **Exécuter** | COMPTABILISEE | **CAI / CAS uniquement** | G-JOU ; G-SOL (sorties) ; G-UNI ; G-INT ; montant exécuté conforme au type ; gardes du type | **✚** | Doc 08 ; engagement libéré ; journée marquée « avec mouvement » |
| T-12 | COMPTABILISEE | Annulation validée | ANNULEE | Système (sur T-A04) | Voir § 9 | **✚ ANN** | — |

¹ DEM : uniquement AUT et RBF à son propre nom.

> Une remise **refusée** par M08 (solde insuffisant, journée close…) laisse l'opération en APPROUVEE. Le refus est tracé dans `demande_comptabilisation`.

---

## 3. Approvisionnement (APP)

Tronc commun, avec ces spécificités (AJ-06) :

| Élément | Règle |
|---|---|
| T-04 Soumettre | Tiers de type BANQUE, DIRECTION ou AUTRE ; pièce de provenance rattachée (🟡 recommandée, non bloquante) |
| T-08 | S'appelle **Confirmer** (type de décision CONFIRMATION) ; plafond `APP` |
| T-11 | « **Fonds reçus** » ; **montant exécuté = montant approuvé** (AJ-11) ; écriture **APP** (+) ; G-SOL sans objet |
| Écart de montant | Si le montant reçu diffère de celui qui a été confirmé, on **rejette** et on ressaisit |
| Annulation | Écriture ANN (−) soumise à G-SOL (RG-36) |

---

## 4. Dépense justifiée (DEP)

| Élément | Règle |
|---|---|
| T-04 Soumettre | Au moins un `rattachement_document` JUSTIFICATIF **ACTIF** ; catégorie de dépense ; document non utilisé ailleurs (INV-17) |
| T-08 | Plafond `DEP` |
| T-11 | « **Fonds remis** » ; **montant exécuté = montant approuvé** (A-06) ; écriture **DEP** (−) |
| Annulation | ANN (+) ; les justificatifs restent rattachés (pièce de l'historique) |

---

## 5. Autorisation de sortie (AUT)

### 5.1 Sortie définitive (AUT / DEFINITIVE)

| Élément | Règle |
|---|---|
| T-08 | Plafond `SOD` |
| Impression | L'original n'est disponible qu'en statut APPROUVEE (DOC-A) |
| T-11 | Montant exécuté ≤ approuvé ; **motif obligatoire si inférieur** ; la différence est **libérée** (D-16, D-20) ; écriture **SOD** (−) |
| Catégorie | Figée à T-11 (RG-14) |
| Pièces ultérieures | Rattachées au rôle AUTRE, **sans** écriture (S-02) |

### 5.2 Avance à régulariser (AUT / AVANCE)

| Élément | Règle |
|---|---|
| T-04 Soumettre | **Contrôle d'éligibilité n° 1** (`v_eligibilite_avance`) : aucune avance échue ou en litige, et encours + montant demandé ≤ plafond ; sinon blocage, sauf dérogation DEMANDEE ou ACCORDEE couvrant chaque blocage |
| T-08 | Plafond `AVA` ; **contrôle d'éligibilité n° 2** |
| T-11 | **Contrôle d'éligibilité n° 3** (dérogations ACCORDEE, non expirées) ; montant exécuté ≤ approuvé ; écriture **AVA** (−) ; **création de l'`avance`** avec A = montant exécuté (AJ-05) ; dérogations passées CONSOMMEE |
| Annulation | Pré-contrôle A-01 (§ 9) |

---

## 6. Restitution en caisse (RES)

Pas d'approbation (AJ-09).

```mermaid
stateDiagram-v2
  state "BROUILLON" as BR
  state "ABANDONNEE" as AB
  state "COMPTABILISEE" as CO
  state "ANNULEE" as AN
  [*] --> BR : créer (CAI)
  BR --> AB : abandonner
  BR --> CO : recevoir les fonds ✚
  CO --> AN : annulation validée ✚
```

| # | De | Transition | Vers | Acteur | Gardes | Journal | Effets |
|---|---|---|---|---|---|:-:|---|
| T-R1 | — | Créer | BROUILLON | CAI/CAS | Motif obligatoire ; liée à une avance (reliquat) **ou** non liée (référence facultative, A-17) | — | — |
| T-R2 | BROUILLON | Abandonner | ABANDONNEE | CAI/CAS | — | — | — |
| T-R3 | BROUILLON | **Recevoir les fonds** | COMPTABILISEE | CAI/CAS | G-JOU ; G-UNI ; si liée : avance OUVERTE, A_VALIDER ou EN_LITIGE et **montant ≤ solde de l'avance** | **✚ RES** | **Numéro RC** attribué ; reçu DOC-B ; solde de l'avance recalculé ; si solde = 0 → avance A_VALIDER |
| T-R4 | COMPTABILISEE | Annulation validée | ANNULEE | Système | G-SOL (sortie de caisse) | **✚ ANN** | Solde de l'avance recalculé (R diminue) |

---

## 7. Remboursement de frais (RBF)

Tronc commun, avec ces spécificités :

| Élément | Règle |
|---|---|
| T-04 Soumettre | Au moins un justificatif ACTIF ; date de la dépense ≥ date du jour − `DELAI_MAX_RBF_JOURS`, sinon la demande est transmise automatiquement à N2 (A-21) |
| Complément d'avance | Créé depuis un dépôt (`avance_liee_id`, `depot_regularisation_id`) ; **montant demandé ≤ J − A − C déjà versés** (A-18) |
| T-08 | Plafond `RBF` |
| T-11 | Montant exécuté ≤ approuvé ; motif si inférieur ; écriture **RBF** (−) ; si lié : solde de l'avance recalculé (C augmente) |

---

## 8. Avance

Objet créé par T-11 d'une AUT/AVANCE (ou par la reprise, V-05-03). Statuts stockés (AJ-01) : OUVERTE, A_VALIDER, REGULARISEE, EN_LITIGE, ANNULEE. **Échue** et **en régularisation** sont des états **dérivés**, affichés en complément.

```mermaid
stateDiagram-v2
  state "OUVERTE" as OU
  state "A_VALIDER" as AV
  state "REGULARISEE" as RG
  state "EN_LITIGE" as LI
  state "ANNULEE" as AN
  [*] --> OU : remise de l'AUT avance (écriture AVA)
  OU --> OU : dépôt, restitution, complément
  OU --> AV : solde = 0
  AV --> OU : refus de la régularisation / solde redevenu > 0
  AV --> RG : validation
  OU --> LI : mise en litige (avance échue)
  LI --> LI : dépôt, restitution, complément
  LI --> AV : solde = 0
  OU --> AN : annulation de l'écriture AVA ✚
```

| # | De | Transition | Vers | Acteur | Gardes | Journal | Effets |
|---|---|---|---|---|---|:-:|---|
| T-V1 | — | Ouvrir | OUVERTE | Système (dans T-11) | A = montant exécuté | (AVA dans T-11) | Échéance = date demandée ou délai paramétré |
| T-V2 | OUVERTE, EN_LITIGE | Déposer des justificatifs | inchangé | CAI/CAS | Documents numérisés ; anti-réutilisation | — | Lignes PROPOSEE ; dépôt DEPOSE |
| T-V3 | OUVERTE, EN_LITIGE, A_VALIDER | Accepter / refuser des lignes | inchangé ou → A_VALIDER / → OUVERTE | N1+ | G-SEP ; G-PLF (`AVA`) ; motif si refus | — | J recalculé ; si solde = 0 → A_VALIDER ; si une ligne est refusée en A_VALIDER → OUVERTE |
| T-V4 | OUVERTE, EN_LITIGE | Restitution du reliquat | inchangé ou → A_VALIDER | CAI/CAS (via T-R3) | R ≤ solde | **✚ RES** | Si solde = 0 → A_VALIDER |
| T-V5 | OUVERTE, EN_LITIGE | Complément (J > A) | inchangé | Circuit RBF (§ 7) | Approbation | **✚ RBF** (à la remise) | Si solde = 0 → A_VALIDER |
| T-V6 | A_VALIDER | Valider la régularisation | REGULARISEE | N1+ | G-SEP ; solde = 0 ; aucun dépôt DEPOSE en attente | — | Avance sortie de l'encours |
| T-V7 | A_VALIDER | Refuser la régularisation | OUVERTE ou EN_LITIGE (statut antérieur) | N1+ | Motif | — | — |
| T-V8 | OUVERTE | Mettre en litige | EN_LITIGE | N2, N3 | Avance **échue** ; motif | — | Reste dans l'encours ; bloque toute nouvelle avance (D-08, D-10) |
| T-V9 | tous sauf REGULARISEE, ANNULEE | Ajouter une note | inchangé | CAI, N1+, CTL | — | — | Note PROCEDURE_EXTERNE possible (D-21) |
| T-V10 | OUVERTE | Annuler | ANNULEE | Système (sur T-A04 visant l'AVA) | A-01 : R = 0, C = 0, aucune ligne PROPOSEE ou ACCEPTEE, aucun dépôt en attente | **✚ ANN** (+A) | Sortie de l'encours |
| T-V11 | (dérivé) | Échéance atteinte | — | Système | Date > échéance et solde > 0 | — | `est_echue` ; relances (UC-60) |

**Transitions inexistantes, volontairement** : EN_LITIGE → OUVERTE (un litige ne se lève que par la régularisation) ; tout statut → « dépense définitive » (D-08) ; REGULARISEE → autre statut (une régularisation validée n'est jamais rouverte) ; « régularisation externe » (D-21).

> ⚠️ **Annulation d'une RES ou d'un RBF lié à une avance REGULARISEE** : elle redonnerait un solde non nul à une avance validée. Proposition : **interdire** ces annulations tant que l'avance est REGULARISEE, sauf décision N3 qui fait repasser l'avance en OUVERTE avec motif (Q-43).

---

## 9. Annulation (demande d'annulation)

```mermaid
stateDiagram-v2
  state "DEMANDEE" as DE
  state "VALIDEE" as VA
  state "REFUSEE" as RF
  state "RETIREE" as RT
  [*] --> DE : demander
  DE --> RT : retirer (demandeur)
  DE --> RF : refuser
  DE --> VA : valider ✚
```

| # | De | Transition | Vers | Acteur | Gardes | Journal | Effets |
|---|---|---|---|---|---|:-:|---|
| T-A01 | — | Demander | DEMANDEE | CAI, N1, N2 | Écriture cible ≠ ANN ; pas d'autre demande DEMANDEE ou VALIDEE sur la cible ; motif | — | Numéro AN |
| T-A02 | DEMANDEE | Retirer | RETIREE | Demandeur | — | — | — |
| T-A03 | DEMANDEE | Refuser | REFUSEE | Valideur | G-SEP ; motif | — | — |
| T-A04 | DEMANDEE | **Valider** | VALIDEE | N1+ (N3 pour OUV, ECM, ECE) | G-SEP ; **PR-02** (≠ approbateur de l'origine) ; G-PLF (`ANNULATION`) ; G-JOU ; **G-SOL si la cible est une entrée** ; **pré-contrôle avance A-01** si la cible est AVA ; Q-43 si la cible est une RES/RBF liée à une avance REGULARISEE | **✚ ANN** | Opération cible → ANNULEE ; avance → ANNULEE si AVA ; écart → voir § 11.3 si ECM/ECE ; possibilité de créer une **opération correctrice** liée (RG-34) |

**Pré-contrôle d'une avance (A-01)** — la validation est refusée et la liste des éléments à traiter est renvoyée si l'un de ces cas existe :

1. une RES liée COMPTABILISEE (à annuler d'abord) ;
2. un RBF lié COMPTABILISE (à annuler d'abord) ;
3. une ligne de justificatif PROPOSEE ou ACCEPTEE (à détacher : statut DETACHEE, motif) ;
4. un dépôt DEPOSE en attente (à retirer).

---

## 10. Clôtures

### 10.1 Journée de caisse

```mermaid
stateDiagram-v2
  state "OUVERTE" as OU
  state "CLOSE_PROVISOIRE" as CP
  state "CLOSE_DEFINITIVE" as CD
  [*] --> OU : premier mouvement du jour (M08)
  OU --> CP : clôture quotidienne provisoire
  OU --> CD : clôture quotidienne définitive
  CP --> CD : clôture définitive
```

Aucune journée n'est créée un jour sans mouvement (D-19). Une journée close n'accepte plus aucune écriture (AJ-08).

### 10.2 Clôture quotidienne

```mermaid
stateDiagram-v2
  state "EN_COURS" as EC
  state "PROVISOIRE" as PR
  state "DEFINITIVE" as DF
  state "ABANDONNEE" as AB
  [*] --> EC : lancer
  EC --> AB : abandonner (avant validation du comptage)
  EC --> DF : comptage sans écart nouveau ni écart reporté de la période
  EC --> PR : comptage avec écart (avec réserve)
  PR --> DF : écarts traités et précédente définitive
```

| # | De | Transition | Vers | Acteur | Gardes | Journal | Effets |
|---|---|---|---|---|---|:-:|---|
| T-C01 | — | Lancer | EN_COURS | CAI/CAS | Au moins une journée OUVERTE avec mouvement depuis la dernière clôture ; aucune autre clôture EN_COURS | — | **Les remises sont suspendues** (V-03-02) ; solde théorique figé |
| T-C02 | EN_COURS | Abandonner | ABANDONNEE | CAI/CAS | Comptage non validé | — | Remises de nouveau possibles |
| T-C03 | EN_COURS | Valider le comptage, sans écart | DEFINITIVE | CAI/CAS | Écart nouveau = 0 ; aucun écart ouvert sur les journées couvertes ; clôture précédente DEFINITIVE | — | Journées → CLOSE_DEFINITIVE ; PV DOC-H « définitive » (S-15) |
| T-C04 | EN_COURS | Valider le comptage, avec écart | PROVISOIRE | CAI/CAS | Réserves obligatoires | — | Création de l'**écart** (CONSTATE) si écart nouveau ≠ 0 ; journées → CLOSE_PROVISOIRE ; PV « provisoire, avec réserve » (D-09) |
| T-C05 | EN_COURS | Valider le comptage sans écart nouveau, avec précédente provisoire | PROVISOIRE | CAI/CAS | Clôture précédente non définitive (S-14) | — | Réserve automatique : « en attente de la clôture du … » |
| T-C06 | PROVISOIRE | Clôturer définitivement | DEFINITIVE | N2, N3 (ou automatique si la seule réserve était la chronologie) | Écarts de la clôture REGULARISE ou RESOLU_SANS_ECRITURE ; précédente DEFINITIVE | — | Journées → CLOSE_DEFINITIVE ; PV définitif ; déclenche T-C06 sur la clôture suivante si elle n'attendait que celle-ci |

### 10.3 Clôture périodique

```mermaid
stateDiagram-v2
  state "EN_COURS" as EC
  state "PROVISOIRE" as PR
  state "DEFINITIVE" as DF
  state "ABANDONNEE" as AB
  [*] --> EC : préparer
  EC --> AB : abandonner
  EC --> PR : arrêter (une journée au moins non définitive)
  EC --> DF : valider (toutes les journées définitives)
  PR --> DF : valider
```

| # | De | Transition | Vers | Acteur | Gardes | Effets |
|---|---|---|---|---|---|---|
| T-P01 | — | Préparer | EN_COURS | CAI/CAS | Période terminée ; toutes les journées avec mouvement de la période sont closes (au moins provisoirement) ; clôture périodique précédente de même périodicité non ABANDONNEE | Consolidation ; comptage facultatif (A-04) |
| T-P02 | EN_COURS | Abandonner | ABANDONNEE | CAI/CAS | — | — |
| T-P03 | EN_COURS | Arrêter | PROVISOIRE | CAI/CAS | Au moins une journée CLOSE_PROVISOIRE | PV DOC-I provisoire |
| T-P04 | EN_COURS, PROVISOIRE | Valider | DEFINITIVE | **N2, N3** | Toutes les journées CLOSE_DEFINITIVE ; précédente DEFINITIVE ; G-SEP (≠ préparateur) | PV DOC-I définitif |

Aucune transition de clôture n'écrit au journal.

---

## 11. Écart et régularisation

### 11.1 Diagramme

```mermaid
stateDiagram-v2
  state "CONSTATE" as CS
  state "EXPLIQUE" as EP
  state "EN_INVESTIGATION" as IV
  state "DECISION_PROPOSEE" as DP
  state "DECIDE" as DC
  state "REGULARISE" as RG
  state "RESOLU_SANS_ECRITURE" as RS
  [*] --> CS : comptage avec écart nouveau
  CS --> EP : expliquer (caissier)
  EP --> IV : ordonner une investigation
  EP --> DP : proposer une décision
  IV --> DP : conclure l'investigation
  DP --> IV : demander un complément
  DP --> DC : décider
  DC --> RG : exécuter la régularisation ✚
  DC --> RS : corrections couvrant tout l'écart
```

### 11.2 Transitions

| # | De | Transition | Vers | Acteur | Gardes | Journal | Effets |
|---|---|---|---|---|---|:-:|---|
| T-E01 | — | Constater | CONSTATE | Système (T-C04, comptage de passation ou inopiné) | Écart nouveau ≠ 0 | — | Numéro EC ; notification N2 |
| T-E02 | CONSTATE | Expliquer | EXPLIQUE | CAI/CAS (constatant) | Texte obligatoire | — | — |
| T-E03 | EXPLIQUE, DECISION_PROPOSEE | Ordonner une investigation | EN_INVESTIGATION | N2, N3 | G-SEP | — | `investigation` EN_COURS ; investigateur désigné (N2, N3, CTL) |
| T-E04 | EN_INVESTIGATION | Conclure | DECISION_PROPOSEE | Investigateur | Conclusions obligatoires | — | Investigation TERMINEE |
| T-E05 | EXPLIQUE | Proposer une décision | DECISION_PROPOSEE | N2, N3 | — | — | — |
| T-E06 | toutes avant DECIDE | Rattacher une correction | inchangé | CAI (saisie) + circuit normal | Opération corrective COMPTABILISEE ou annulation VALIDEE (dans la période ouverte, S-13) | (✚ par son propre circuit) | `ecart_correction` ; montant à régulariser recalculé |
| T-E07 | DECISION_PROPOSEE | **Décider** | DECIDE | **N2** (montant ≤ `SEUIL_DECISION_ECART_N3`) ou **N3** | G-SEP (≠ constatant, ≠ investigateur 🟡) ; nature de la décision ; **personne responsable uniquement si RESPONSABILITE_PERSONNE** (D-15) | — | `decision` DECISION_ECART |
| T-E08 | DECIDE | **Exécuter la régularisation** | REGULARISE | Système, à la demande du décideur ou du caissier | Montant à régulariser > 0 ; G-JOU ; G-UNI ; G-SOL pour ECM (toujours satisfait si le comptage est juste) | **✚ ECM / ECE** (datée du jour, S-13) | PV d'écart DOC-G ; T-C06 possible |
| T-E09 | DECIDE | Constater la résolution | RESOLU_SANS_ECRITURE | Système | Montant à régulariser = 0 | — | PV d'écart ; T-C06 possible |

### 11.3 Cas particuliers

| Cas | Traitement |
|---|---|
| Une personne reconnue responsable rembourse | **Restitution en caisse** (RES, non liée, référence = écart) **après** l'écriture ECM ; les deux mouvements restent visibles |
| Annulation d'une écriture ECM/ECE (erreur de décision) | Demande d'annulation validée par **N3** ; l'écart repasse en DECISION_PROPOSEE pour une nouvelle décision |
| Écart constaté pendant une passation | Même cycle ; la passation ne peut être SIGNEE qu'avec des réserves mentionnant le n° d'écart |
| Comptage inopiné | Même cycle ; rattaché à la journée en cours, sans clôture |

---

## 12. Dérogation

```mermaid
stateDiagram-v2
  state "DEMANDEE" as DE
  state "ACCORDEE" as AC
  state "REFUSEE" as RF
  state "CONSOMMEE" as CO
  state "EXPIREE" as EX
  state "REVOQUEE" as RV
  [*] --> DE : demander
  DE --> AC : accorder
  DE --> RF : refuser
  AC --> CO : remise de l'avance
  AC --> EX : validité dépassée (système)
  AC --> RV : révoquer
```

| # | Transition | Acteur | Gardes |
|---|---|---|---|
| T-D1 | Demander | CAI, N1, N2 | Opération AUT/AVANCE BROUILLON ou SOUMISE réellement bloquée par ce type ; une seule par type |
| T-D2 | Accorder / refuser | N2, N3 | G-SEP ; G-PLF (`DEROGATION`) ; motif si refus |
| T-D3 | Consommer | Système (dans T-11) | Validité non dépassée |
| T-D4 | Expirer | Système | `valable_jusqu_au` dépassé |
| T-D5 | Révoquer | N2, N3 | Avant la consommation ; motif |

---

## 13. Synthèse : transitions qui écrivent au journal

| Transition | Écriture | Sens |
|---|---|---|
| T-11 APP (fonds reçus) | APP | + |
| T-11 DEP (fonds remis) | DEP | − |
| T-11 AUT définitive | SOD | − |
| T-11 AUT avance | AVA | − |
| T-11 RBF | RBF | − |
| T-R3 RES (fonds reçus) | RES | + |
| T-E08 régularisation d'écart | ECM / ECE | − / + |
| T-A04 validation d'annulation | ANN | inverse de la cible |
| Reprise d'ouverture validée (N3) | OUV | + |

**Aucune autre transition n'écrit au journal** (règle d'or, D-07).

---

## 14. Points à valider

| # | Point | Proposition |
|---|---|---|
| **Q-43** | Annulation d'une RES ou d'un RBF lié à une avance déjà REGULARISEE | Interdite, sauf décision N3 qui rouvre l'avance (OUVERTE) avec motif |
| V-07-01 | Le décideur d'un écart doit-il être distinct de l'investigateur ? | Oui (🟡) |
| V-07-02 | Une clôture provisoire due **uniquement** à la chronologie passe automatiquement en définitive dès que la précédente l'est | Oui |
| V-07-03 | Suspension des remises pendant une clôture EN_COURS | Oui |
