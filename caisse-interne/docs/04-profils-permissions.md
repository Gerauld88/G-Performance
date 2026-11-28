# 04 — Profils, permissions et plafonds

| Élément | Valeur |
|---|---|
| Version | 0.1 — Étape 2 |
| Références | `01-architecture-initiale.md` v0.4 (D-12, S-01, A-02, A-05, A-07) |
| Statut | **Proposition à valider** — les **montants** de plafonds sont des **exemples** à remplacer par vos valeurs |

---

## 1. Profils

| Code | Profil | Niveau | Mission |
|---|---|:-:|---|
| **CAI** | Caissier | — | Tient la caisse : saisie, remise, réception, comptage |
| **CAS** | Caissier suppléant | — | Mêmes droits que CAI, uniquement pendant une période d'activation (absence du titulaire) |
| **DEM** | Demandeur | — | Facultatif (A-22) : saisit ses propres demandes et consulte ses avances |
| **N1** | Responsable de service | 1 | Approbation de premier niveau, validation courante |
| **N2** | Responsable financier / DAF | 2 | Approbation intermédiaire, dérogations, écarts, litiges, clôtures périodiques |
| **N3** | Direction générale | 3 | Approbation supérieure, dérogations, écarts importants, reprise d'ouverture |
| **CTL** | Contrôleur / auditeur | — | Lecture intégrale, investigation, exports d'audit |
| **CPT** | Comptable | — | Lecture des écritures, rapports, export comptable, catégories |
| **ADM** | Administrateur fonctionnel | — | Utilisateurs, profils, paramètres ; **aucune** action financière |

Un utilisateur peut cumuler plusieurs profils, sous réserve des **incompatibilités** du § 4.

---

## 2. Matrice des permissions

Légende : ✔ autorisé · ◐ autorisé sous condition (voir note) · — interdit.

### 2.1 Opérations

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Créer / soumettre une opération (toutes) | ✔ | ◐¹ | ✔ | ✔ | ✔ | — | — | — |
| Approuver / rejeter / renvoyer | — | — | ◐² | ◐² | ◐² | — | — | — |
| Retirer une approbation | — | — | ◐² | ◐² | ◐² | — | — | — |
| Confirmer un approvisionnement | — | — | ◐² | ◐² | ◐² | — | — | — |
| Imprimer une pièce (original) | ✔ | — | — | — | — | — | — | — |
| Réimprimer (duplicata) | ✔ | — | ✔ | ✔ | ✔ | ✔ | — | — |
| **Remettre / recevoir les fonds** | ✔ | — | — | — | — | — | — | — |
| Remise partielle | ✔ | — | — | — | — | — | — | — |

¹ DEM : uniquement des demandes d'autorisation ou de remboursement de frais **à son propre nom**.
² Dans la limite du plafond du profil (§ 3) ; jamais sur sa propre opération.

### 2.2 Avances et dérogations

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Déposer une régularisation | ✔ | — | — | — | — | — | — | — |
| Valider / refuser une régularisation | — | — | ◐³ | ✔ | ✔ | — | — | — |
| Mettre en litige | — | — | — | ✔ | ✔ | — | — | — |
| Ajouter une note | ✔ | — | ✔ | ✔ | ✔ | ✔ | — | — |
| Demander une dérogation | ✔ | — | ✔ | ✔ | — | — | — | — |
| Accorder / refuser une dérogation | — | — | — | ◐⁴ | ✔ | — | — | — |
| Consulter ses propres avances | — | ✔ | — | — | — | — | — | — |

³ N1 : régularisations dont le montant avancé est dans son plafond.
⁴ N2 : jamais sur une dérogation qu'il a lui-même demandée.

### 2.3 Annulations

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Demander une annulation | ✔ | — | ✔ | ✔ | — | — | — | — |
| Valider une annulation | — | — | ◐⁵ | ✔ | ✔ | — | — | — |

⁵ Dans son plafond, et jamais sur sa propre demande ni sur une opération qu'il a approuvée.

### 2.4 Comptages, écarts et clôtures

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Comptage et clôture quotidienne | ✔ | — | — | — | — | — | — | — |
| Comptage inopiné | — | — | — | ✔ | ✔ | ✔ | — | — |
| Expliquer un écart | ✔ | — | — | — | — | — | — | — |
| Ordonner une investigation | — | — | — | ✔ | ✔ | — | — | — |
| Mener une investigation | — | — | — | ✔ | ✔ | ✔ | — | — |
| Décider d'un écart | — | — | — | ◐⁶ | ✔ | — | — | — |
| Clôture définitive d'une journée avec écart | — | — | — | ✔ | ✔ | — | — | — |
| Clôture périodique (préparer / valider) | ✔ / — | — | — | — / ✔ | — / ✔ | — | — | — |
| Passation de caisse | ✔ | — | ✔ | ✔ | ✔ | — | — | — |
| Valider la reprise d'ouverture | — | — | — | — | ✔ | — | — | — |

⁶ N2 : en dessous du seuil de décision N3 (paramètre).

### 2.5 Consultation, rapports, administration

| Action | CAI | DEM | N1 | N2 | N3 | CTL | CPT | ADM |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Tableau de bord | ✔ | — | ✔ | ✔ | ✔ | ✔ | ✔ | — |
| Journal et rapports | ✔ | — | ◐⁷ | ✔ | ✔ | ✔ | ✔ | — |
| Exports PDF / Excel | ✔ | — | ◐⁷ | ✔ | ✔ | ✔ | ✔ | — |
| Export comptable | — | — | — | ✔ | — | — | ✔ | — |
| Ligne de vie / historique complet | — | — | ◐⁷ | ✔ | ✔ | ✔ | — | ◐⁸ |
| Gérer utilisateurs, profils, délégations | — | — | — | — | — | — | — | ✔ |
| Paramètres et plafonds | — | — | — | — | — | — | — | ✔⁹ |
| Catégories de dépenses et comptes | — | — | — | — | — | — | ✔ | ✔ |
| Tiers | ✔ | — | — | — | — | — | — | ✔ |

⁷ N1 : limité à son service. ⁸ ADM : historique des actions d'administration uniquement.
⁹ Toute modification des plafonds et des délais est historisée et signalée à N3 (🟡 V-04-02).

---

## 3. Matrice des plafonds d'approbation (exemple)

> ⚠️ **Les montants ci-dessous sont des exemples**, à remplacer par les vôtres. Tout est configurable par profil et par type d'opération (D-12).

| Type d'opération | N1 | N2 | N3 |
|---|--:|--:|--:|
| Dépense justifiée | 50 000 | 500 000 | illimité |
| Sortie définitive | 25 000 | 250 000 | illimité |
| Avance à régulariser | 50 000 | 500 000 | illimité |
| Remboursement de frais | 50 000 | 500 000 | illimité |
| Confirmation d'approvisionnement | 500 000 | 5 000 000 | illimité |
| Validation d'annulation | 50 000 | 500 000 | illimité |
| Décision d'écart | — | 25 000 | illimité |

| Autres paramètres (exemples) | Valeur |
|---|--:|
| Plafond d'encours par défaut, par bénéficiaire | 200 000 |
| Délai de régularisation par défaut | 15 jours |
| Alerte préventive | J−3 |
| Fréquence des relances après échéance | 3 jours |
| Escalade après | 2 relances |
| Expiration d'une approbation non exécutée | 7 jours |
| Délai maximal d'une demande de remboursement de frais | 30 jours (A-21) |
| Seuil de tolérance des écarts | 0 (A-20) |
| Alerte clôture provisoire non régularisée | 3 jours |

---

## 4. Règles contextuelles et incompatibilités

| # | Règle |
|---|---|
| PR-01 | Nul n'approuve, ne valide ou ne décide un objet dont il est l'auteur, le constatant ou le demandeur (S-01, A-07) |
| PR-02 | L'approbateur d'une opération ne peut pas valider son annulation |
| PR-03 | Un montant au-delà du plafond du profil est **transmis** au niveau supérieur ; il n'est jamais refusé pour ce seul motif |
| PR-04 | Le profil CAI (ou CAS activé) est le **seul** qui déclenche une remise ou une réception |
| PR-05 | **Incompatibilité** : un même utilisateur ne peut pas être CAI et N1/N2/N3 sur la même caisse ; ADM ne peut cumuler aucun profil financier |
| PR-06 | Une délégation transfère les droits d'approbation (et le plafond) du délégant, pour une période donnée, sans transmettre de droits supplémentaires ; elle est historisée |
| PR-07 | Le solde négatif n'est dérogeable par **aucun** profil (D-11) |
| PR-08 | Les droits sont évalués **au moment de l'action**, et le profil du décideur est conservé dans la décision |

---

## 5. Points à valider

| # | Point | Proposition |
|---|---|---|
| V-04-01 | Valeurs réelles des plafonds et des paramètres | À fournir |
| V-04-02 | Modification des plafonds : simple saisie ADM, ou validation N3 | Saisie ADM + notification N3 |
| V-04-03 | Un N1 consulte-t-il uniquement son service ? | Oui |
| V-04-04 | Le profil DEM est-il activé au démarrage ? | Non ; le caissier saisit au nom des bénéficiaires |
