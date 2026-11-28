# 04 — Profils, responsabilités, permissions et plafonds

| Élément | Valeur |
|---|---|
| Version | **0.2** — Matrice détaillée par action (phase de conception détaillée) |
| Références | `01-architecture-initiale.md` v0.4 (D-12, S-01, A-02, A-05, A-07) · `06-modele-donnees-logique.md` · `07-cycles-de-vie.md` |
| Statut | **Proposition à valider** — les **montants** de plafonds sont des **exemples** |
| Historique | 0.1 : première matrice · 0.2 : distinction création / soumission / approbation / exécution / comptabilisation / annulation / consultation / impression / export / administration ; catalogue des permissions |

---

## 1. Profils et responsabilités

| Code | Profil | Niveau | Responsabilités | Ne peut jamais |
|---|---|:-:|---|---|
| **CAI** | Caissier | — | Tenue physique de la caisse ; saisie ; **exécution** des remises et réceptions ; impression des originaux ; dépôts de régularisation ; comptages ; constat et explication des écarts ; préparation des clôtures | Approuver, valider, décider, accorder une dérogation |
| **CAS** | Caissier suppléant | — | Droits de CAI pendant sa période d'activation | Agir en dehors de la période d'activation |
| **DEM** | Demandeur | — | Saisie et soumission de **ses propres** demandes (AUT, RBF) ; consultation de ses avances | Toute action sur les opérations d'autrui |
| **N1** | Responsable de service | 1 | Approbation dans son plafond et son périmètre ; validation des régularisations ; validation des annulations courantes | Décider d'un écart ; accorder une dérogation |
| **N2** | Responsable financier / DAF | 2 | Approbation intermédiaire ; dérogations ; litiges ; investigations et décisions d'écart (sous le seuil N3) ; clôtures définitives avec écart ; clôtures périodiques ; export comptable | Exécuter une remise |
| **N3** | Direction générale | 3 | Niveau supérieur ; décisions d'écart importantes ; annulation d'OUV, ECM, ECE ; reprise d'ouverture ; levée d'une suspension d'intégrité | Exécuter une remise |
| **CTL** | Contrôleur / auditeur | — | Lecture intégrale ; comptages inopinés ; investigations ; contrôles d'intégrité ; exports d'audit | Créer, approuver ou exécuter une opération |
| **CPT** | Comptable | — | Lecture du journal ; rapports ; export comptable ; gestion des catégories et des comptes | Toute action sur une opération |
| **ADM** | Administrateur fonctionnel | — | Utilisateurs, profils, délégations, plafonds, paramètres, référentiels | **Toute** action financière, y compris la consultation détaillée des opérations (🟡) |

> **Comptabilisation** : aucun profil ne « comptabilise ». La comptabilisation est un **effet automatique** de M08, déclenché par trois actions humaines seulement : l'**exécution** (CAI/CAS), la **validation d'une annulation** et l'**exécution d'une décision d'écart** (doc 08 § 2).

---

## 2. Catégories d'actions

| Catégorie | Définition | Effet sur le journal |
|---|---|:-:|
| **Créer** | Ouvrir un brouillon | — |
| **Modifier** | Changer un brouillon (auteur seulement) | — |
| **Soumettre** | Transmettre pour approbation ; numéro définitif | — |
| **Approuver** | Approuver, confirmer, rejeter, renvoyer, transmettre, retirer | — |
| **Exécuter** | Constater la remise ou la réception effective des fonds | **✚** (via M08) |
| **Demander l'annulation** | Proposer une contre-passation, avec motif | — |
| **Valider l'annulation** | Accepter la contre-passation | **✚ ANN** (via M08) |
| **Consulter** | Voir la liste, le détail, la ligne de vie | — |
| **Imprimer** | Original ou duplicata | — |
| **Exporter** | PDF / Excel / export comptable | — |
| **Administrer** | Utilisateurs, profils, paramètres, référentiels | — |

---

## 3. Matrice des permissions par objet

Légende : **✔** autorisé · **◐** sous condition (renvoi de note) · **—** interdit.
Colonnes : CAI (et CAS activé) · DEM · N1 · N2 · N3 · CTL · CPT · ADM.

### 3.1 Approvisionnement (APP)

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Créer / modifier | ✔ | — | — | — | — | — | — | — |
| Soumettre | ✔ | — | — | — | — | — | — | — |
| Confirmer / rejeter / renvoyer | — | — | ◐ᴾ | ◐ᴾ | ✔ | — | — | — |
| **Exécuter (fonds reçus)** | ✔ | — | — | — | — | — | — | — |
| Demander l'annulation | ✔ | — | ✔ | ✔ | — | — | — | — |
| Valider l'annulation | — | — | ◐ᴾᴬ | ◐ᴾᴬ | ◐ᴬ | — | — | — |
| Consulter | ✔ | — | ✔ | ✔ | ✔ | ✔ | ✔ | — |
| Imprimer (original / duplicata) | ✔ / ✔ | — | — / ✔ | — / ✔ | — / ✔ | — / ✔ | — | — |

### 3.2 Dépense justifiée (DEP)

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Créer / modifier | ✔ | — | ✔ | ✔ | ✔ | — | — | — |
| Joindre / détacher un justificatif (brouillon) | ✔ | — | ✔ | ✔ | ✔ | — | — | — |
| Soumettre | ✔ | — | ✔ | ✔ | ✔ | — | — | — |
| Approuver / rejeter / renvoyer / transmettre | — | — | ◐ᴾˢ | ◐ᴾ | ◐ᴾ | — | — | — |
| Retirer l'approbation | — | — | ◐ | ✔ | ✔ | — | — | — |
| **Exécuter (fonds remis)** | ✔ | — | — | — | — | — | — | — |
| Demander / valider l'annulation | ✔ / — | — | ✔ / ◐ᴾᴬ | ✔ / ◐ᴾᴬ | — / ◐ᴬ | — | — | — |
| Consulter | ✔ | — | ◐ˢ | ✔ | ✔ | ✔ | ✔ | — |
| Imprimer (original / duplicata) | ✔ / ✔ | — | — / ✔ | — / ✔ | — / ✔ | — / ✔ | — | — |

### 3.3 Autorisation de sortie — définitive et avance (AUT)

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Créer / modifier | ✔ | ◐ᴰ | ✔ | ✔ | ✔ | — | — | — |
| Soumettre (contrôle d'éligibilité si avance) | ✔ | ◐ᴰ | ✔ | ✔ | ✔ | — | — | — |
| Approuver / rejeter / renvoyer / transmettre | — | — | ◐ᴾˢ | ◐ᴾ | ◐ᴾ | — | — | — |
| Retirer l'approbation | — | — | ◐ | ✔ | ✔ | — | — | — |
| Imprimer l'original (après approbation) | ✔ | — | — | — | — | — | — | — |
| **Exécuter (remise totale ou partielle)** | ✔ | — | — | — | — | — | — | — |
| Demander / valider l'annulation | ✔ / — | — | ✔ / ◐ᴾᴬ | ✔ / ◐ᴾᴬ | — / ◐ᴬ | — | — | — |
| Consulter | ✔ | ◐ᴰ | ◐ˢ | ✔ | ✔ | ✔ | ✔ | — |
| Réimprimer (duplicata) | ✔ | — | ✔ | ✔ | ✔ | ✔ | — | — |

### 3.4 Dérogation

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Demander | ✔ | — | ✔ | ✔ | — | — | — | — |
| Accorder / refuser | — | — | — | ◐ᴾˢ | ✔ˢ | — | — | — |
| Révoquer (avant consommation) | — | — | — | ✔ | ✔ | — | — | — |
| Consulter | ✔ | — | ✔ | ✔ | ✔ | ✔ | — | — |

**Aucun profil** ne peut obtenir de dérogation au solde négatif (D-11).

### 3.5 Avance et régularisation

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Créer un dépôt, saisir des justificatifs | ✔ | — | — | — | — | — | — | — |
| Retirer un dépôt en attente | ✔ | — | — | — | — | — | — | — |
| Accepter / refuser des justificatifs | — | — | ◐ᴾ | ✔ | ✔ | — | — | — |
| Détacher un justificatif (avant annulation) | ✔ | — | — | ✔ | ✔ | — | — | — |
| Valider / refuser la régularisation | — | — | ◐ᴾ | ✔ | ✔ | — | — | — |
| Mettre en litige | — | — | — | ✔ | ✔ | — | — | — |
| Ajouter une note | ✔ | — | ✔ | ✔ | ✔ | ✔ | — | — |
| Consulter | ✔ | ◐ᴰ | ◐ˢ | ✔ | ✔ | ✔ | ✔ | — |
| Imprimer la fiche d'avance / relance | ✔ | — | ✔ | ✔ | ✔ | ✔ | — | — |

### 3.6 Restitution en caisse (RES)

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Créer / modifier / abandonner | ✔ | — | — | — | — | — | — | — |
| **Exécuter (fonds reçus)** | ✔ | — | — | — | — | — | — | — |
| Demander / valider l'annulation | ✔ / — | — | ✔ / ◐ᴾᴬ | ✔ / ◐ᴾᴬ | — / ◐ᴬ | — | — | — |
| Consulter | ✔ | ◐ᴰ | ◐ˢ | ✔ | ✔ | ✔ | ✔ | — |
| Imprimer le reçu (original / duplicata) | ✔ / ✔ | — | — / ✔ | — / ✔ | — / ✔ | — / ✔ | — | — |

### 3.7 Remboursement de frais (RBF)

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Créer / modifier | ✔ | ◐ᴰ | ✔ | ✔ | ✔ | — | — | — |
| Soumettre | ✔ | ◐ᴰ | ✔ | ✔ | ✔ | — | — | — |
| Approuver / rejeter / renvoyer / transmettre | — | — | ◐ᴾˢ | ◐ᴾ | ◐ᴾ | — | — | — |
| **Exécuter (remise totale ou partielle)** | ✔ | — | — | — | — | — | — | — |
| Demander / valider l'annulation | ✔ / — | — | ✔ / ◐ᴾᴬ | ✔ / ◐ᴾᴬ | — / ◐ᴬ | — | — | — |
| Consulter | ✔ | ◐ᴰ | ◐ˢ | ✔ | ✔ | ✔ | ✔ | — |

### 3.8 Annulations (transverse)

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Demander (APP, DEP, SOD, AVA, RES, RBF) | ✔ | — | ✔ | ✔ | — | — | — | — |
| Demander (OUV, ECM, ECE) | — | — | — | ✔ | — | — | — | — |
| Retirer sa demande | ✔ | — | ✔ | ✔ | — | — | — | — |
| Valider / refuser (APP, DEP, SOD, AVA, RES, RBF) | — | — | ◐ᴾᴬ | ◐ᴾᴬ | ◐ᴬ | — | — | — |
| Valider / refuser (OUV, ECM, ECE) | — | — | — | — | ◐ᴬ | — | — | — |
| Consulter | ✔ | — | ◐ˢ | ✔ | ✔ | ✔ | ✔ | — |

### 3.9 Comptages, écarts, clôtures, passations

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Lancer / abandonner une clôture quotidienne | ✔ | — | — | — | — | — | — | — |
| Saisir le comptage et valider la clôture quotidienne | ✔ | — | — | — | — | — | — | — |
| Comptage inopiné | — | — | — | ✔ | ✔ | ✔ | — | — |
| Expliquer un écart | ✔ | — | — | — | — | — | — | — |
| Ordonner une investigation | — | — | — | ✔ | ✔ | — | — | — |
| Mener une investigation | — | — | — | ✔ | ✔ | ✔ | — | — |
| Proposer une décision d'écart | — | — | — | ✔ | ✔ | ✔ | — | — |
| **Décider** d'un écart | — | — | — | ◐ᴱ | ✔ | — | — | — |
| **Exécuter la régularisation** (ECM / ECE) | ✔ | — | — | ✔ | ✔ | — | — | — |
| Clôture quotidienne provisoire → définitive | — | — | — | ✔ | ✔ | — | — | — |
| Préparer une clôture périodique | ✔ | — | — | — | — | — | — | — |
| Valider une clôture périodique | — | — | — | ◐ᴬ | ◐ᴬ | — | — | — |
| Passation (sortant / entrant) | ✔ | — | — | — | — | — | — | — |
| Valider une passation | — | — | ✔ | ✔ | ✔ | — | — | — |
| Consulter (comptages, écarts, clôtures, PV) | ✔ | — | — | ✔ | ✔ | ✔ | ✔ | — |

### 3.10 Rapports, exports, consultation transverse

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Tableau de bord | ✔ | — | ◐ˢ | ✔ | ✔ | ✔ | ✔ | — |
| Journal de caisse (RP-01) | ✔ | — | — | ✔ | ✔ | ✔ | ✔ | — |
| Rapports d'avances, d'écarts, de dérogations, d'annulations | ✔ | — | ◐ˢ | ✔ | ✔ | ✔ | ◐ | — |
| Export PDF / Excel | ✔ | — | ◐ˢ | ✔ | ✔ | ✔ | ✔ | — |
| **Export comptable** (RP-43) | — | — | — | ✔ | — | — | ✔ | — |
| Ligne de vie d'un objet | — | — | ◐ˢ | ✔ | ✔ | ✔ | — | — |
| Journal des actions / connexions | — | — | — | — | ✔ | ✔ | — | ◐ᴹ |
| Contrôle d'intégrité (lancer, consulter) | — | — | — | — | ✔ | ✔ | — | — |
| Lever une suspension d'intégrité | — | — | — | — | ✔ | — | — | — |

### 3.11 Administration et référentiels

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Utilisateurs (créer, suspendre, désactiver) | — | — | — | — | — | — | — | ✔ |
| Affectations de profils | — | — | — | — | — | — | — | ✔ |
| Délégations | — | — | ◐ᴸ | ◐ᴸ | ◐ᴸ | — | — | ✔ |
| Plafonds d'approbation | — | — | — | — | — | — | — | ✔ᴺ |
| Paramètres | — | — | — | — | — | — | — | ✔ᴺ |
| Tiers | ✔ | — | — | — | — | — | — | ✔ |
| Catégories de dépenses et comptes | — | — | — | — | — | — | ✔ | ✔ |
| Billetage (valeurs faciales) | — | — | — | — | — | — | — | ✔ |
| Entreprise, caisse, modèles d'impression | — | — | — | — | — | — | — | ✔ |
| Reprise d'ouverture : préparer / valider | ✔ / — | — | — | — | — / ✔ | — | — | — |

### 3.12 Notes de la matrice

| Note | Condition |
|---|---|
| ᴾ | Dans la limite du **plafond** du profil pour ce type d'objet ; au-delà, seule la transmission au niveau supérieur est possible |
| ˢ | N1 : limité à son **périmètre de service** ; jamais sur sa propre opération (PR-01) |
| ᴬ | **Séparation** : jamais sur sa propre demande ; pour une annulation, jamais si le valideur a approuvé l'opération d'origine (PR-02) |
| ᴰ | DEM : uniquement les demandes **à son propre nom** (tiers lié à son compte) |
| ᴱ | N2 : écarts d'un montant ≤ `SEUIL_DECISION_ECART_N3` ; au-delà, N3 |
| ᴸ | Un approbateur peut déléguer ses propres droits, pour une période, à un utilisateur non incompatible ; ADM peut créer toute délégation |
| ᴺ | Toute modification est historisée et **notifiée à N3** (V-04-02) |
| ᴹ | ADM : actions d'administration uniquement |

---

## 4. Catalogue des permissions (table `permission`)

| Code | Description |
|---|---|
| `APP.CREER`, `APP.SOUMETTRE`, `APP.CONFIRMER`, `APP.EXECUTER` | Approvisionnement |
| `DEP.CREER`, `DEP.SOUMETTRE`, `DEP.APPROUVER`, `DEP.EXECUTER` | Dépense justifiée |
| `AUT.CREER`, `AUT.CREER_PROPRE`, `AUT.SOUMETTRE`, `AUT.APPROUVER`, `AUT.EXECUTER`, `AUT.IMPRIMER_ORIGINAL` | Autorisation de sortie |
| `RES.CREER`, `RES.EXECUTER` | Restitution |
| `RBF.CREER`, `RBF.CREER_PROPRE`, `RBF.SOUMETTRE`, `RBF.APPROUVER`, `RBF.EXECUTER` | Remboursement de frais |
| `OPERATION.RETIRER_APPROBATION`, `OPERATION.CONSULTER`, `OPERATION.CONSULTER_SERVICE`, `OPERATION.CONSULTER_PROPRE`, `PIECE.REIMPRIMER` | Transverse opérations |
| `DEROGATION.DEMANDER`, `DEROGATION.ACCORDER`, `DEROGATION.REVOQUER` | Dérogations |
| `AVANCE.DEPOSER`, `AVANCE.VALIDER_JUSTIFICATIFS`, `AVANCE.VALIDER_REGULARISATION`, `AVANCE.METTRE_EN_LITIGE`, `AVANCE.NOTER`, `AVANCE.DETACHER` | Avances |
| `ANNULATION.DEMANDER`, `ANNULATION.DEMANDER_SPECIALE`, `ANNULATION.VALIDER`, `ANNULATION.VALIDER_SPECIALE` | Annulations (SPECIALE = OUV, ECM, ECE) |
| `CLOTURE.QUOTIDIENNE`, `CLOTURE.DEFINITIVE`, `CLOTURE.PERIODIQUE_PREPARER`, `CLOTURE.PERIODIQUE_VALIDER` | Clôtures |
| `COMPTAGE.INOPINE`, `ECART.EXPLIQUER`, `ECART.ORDONNER_INVESTIGATION`, `ECART.INVESTIGUER`, `ECART.PROPOSER`, `ECART.DECIDER`, `ECART.EXECUTER` | Écarts |
| `PASSATION.EFFECTUER`, `PASSATION.VALIDER` | Passation |
| `RAPPORT.CONSULTER`, `RAPPORT.EXPORTER`, `EXPORT.COMPTABLE`, `HISTORIQUE.CONSULTER`, `AUDIT.CONSULTER`, `INTEGRITE.CONTROLER`, `INTEGRITE.LEVER_SUSPENSION` | Consultation et contrôle |
| `ADMIN.UTILISATEURS`, `ADMIN.AFFECTATIONS`, `ADMIN.DELEGATIONS`, `DELEGATION.PROPRE`, `ADMIN.PLAFONDS`, `ADMIN.PARAMETRES`, `ADMIN.REFERENTIELS`, `REFERENTIEL.TIERS`, `REFERENTIEL.CATEGORIES` | Administration |
| `REPRISE.PREPARER`, `REPRISE.VALIDER` | Reprise d'ouverture |

Les permissions sont **livrées avec le logiciel** ; ADM ne fait qu'attribuer des profils. La composition des profils (`profil_permission`) suit la matrice du § 3 et n'est pas modifiable depuis l'interface (🟡 V-04-05).

---

## 5. Matrice des plafonds (exemple)

> ⚠️ **Montants d'exemple**, à remplacer par les vôtres (D-12). Table `plafond_approbation`.

| Type d'objet | N1 | N2 | N3 |
|---|--:|--:|--:|
| APP — confirmation d'approvisionnement | 500 000 | 5 000 000 | illimité |
| DEP — dépense justifiée | 50 000 | 500 000 | illimité |
| SOD — sortie définitive | 25 000 | 250 000 | illimité |
| AVA — avance à régulariser | 50 000 | 500 000 | illimité |
| RBF — remboursement de frais | 50 000 | 500 000 | illimité |
| ANNULATION | 50 000 | 500 000 | illimité |
| ECART — décision | — | 25 000 | illimité |
| DEROGATION — montant de l'avance concernée | — | 500 000 | illimité |

Les autres paramètres (délais, encours, seuils) figurent au doc 06 § A11.

---

## 6. Règles contextuelles et incompatibilités

| # | Règle |
|---|---|
| PR-01 | Nul n'approuve, ne valide, ne décide ou n'accorde un objet dont il est l'auteur, le constatant ou le demandeur |
| PR-02 | L'approbateur d'une opération ne peut pas valider son annulation |
| PR-03 | Un montant supérieur au plafond est **transmis** au niveau supérieur, jamais refusé pour ce seul motif |
| PR-04 | Seuls CAI et CAS (activé) **exécutent** une remise ou une réception |
| PR-05 | **Incompatibilités** sur une même caisse et des périodes qui se chevauchent : CAI/CAS ↔ N1/N2/N3 ; ADM ↔ tout profil financier |
| PR-06 | Une délégation transmet les droits et le plafond du délégant, pour une période, sans droits supplémentaires ; elle ne permet pas de contourner PR-01 et PR-05 |
| PR-07 | Le solde négatif n'est dérogeable par **aucun** profil (D-11) |
| PR-08 | Les droits sont évalués **au moment de l'action** ; le profil utilisé est conservé dans la `decision` |
| PR-09 | MFA obligatoire pour les profils CAI, CAS, N1, N2, N3, ADM (🟡) |
| PR-10 | Un utilisateur SUSPENDU ou DESACTIVE perd immédiatement tous ses droits ; ses délégations sont révoquées |
| PR-11 | Le caissier peut **saisir et exécuter** la même opération (ce n'est pas une approbation) ; l'approbation intermédiaire par un tiers assure le contrôle |

---

## 7. Points à valider

| # | Point | Proposition |
|---|---|---|
| V-04-01 | Valeurs réelles des plafonds et des paramètres | À fournir |
| V-04-02 | Modification des plafonds : saisie ADM + notification N3, ou validation N3 | Saisie ADM + notification N3 |
| V-04-03 | Un N1 consulte uniquement son service | Oui |
| V-04-04 | Profil DEM activé au démarrage | Non |
| V-04-05 | Composition des profils figée (non modifiable par ADM) | Oui |
| V-04-06 | ADM sans accès au détail des opérations | Oui |
| V-04-07 | N2/N3 peuvent exécuter une régularisation d'écart (en plus du caissier) | Oui : c'est l'exécution d'une décision, sans remise d'espèces |
