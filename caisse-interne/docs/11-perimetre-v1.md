# 11 — Périmètre de la version 1 (simplifiée)

| Élément | Valeur |
|---|---|
| Version | 0.1 |
| Décision | Le client juge le logiciel trop riche : la **version 1** est réduite à l'essentiel. Les autres fonctions sont **reportées**, pas supprimées (la conception des documents 01 à 09 reste valable pour les versions suivantes). |
| Statut | **Validé par le client** (périmètre ci-dessous) |

## 1. Ce que fait CashFlow V1

| # | Fonction | Contenu V1 |
|---|---|---|
| 1 | **Entrées d'argent** | Approvisionnement de la caisse ; autre entrée (restitution, trop-perçu) avec motif |
| 2 | **Dépenses** | Sortie avec justificatif (facture, ticket) ; inclut le remboursement d'un salarié qui a avancé les frais |
| 3 | **Autorisations de sortie** | Sortie sans justificatif externe : bon généré, imprimé, signé, comptabilisé une seule fois. **Une autorisation de sortie est une dépense** : elle figure dans la liste des dépenses et dans leurs totaux (décision du client) |
| 4 | **Validation** | Un seul niveau : le **Responsable** approuve les sorties ; le caissier remet les fonds |
| 5 | **Journal et solde** | Journal inaltérable, solde calculé, jamais négatif |
| 6 | **Annulation** | Écriture inverse avec motif, validée par le Responsable |
| 7 | **Clôture du jour** | Comptage, écart enregistré et expliqué, validé par le Responsable avant régularisation |
| 8 | **Tableau de bord** | Solde, entrées et dépenses du mois (dont autorisations de sortie), dépenses par catégorie, opérations en attente ; export du journal en PDF et Excel |
| 9 | **Utilisateurs** | 3 rôles : **Caissier**, **Responsable**, **Administrateur** (+ consultation pour la Direction et la comptabilité) |

## 2. Règles conservées (non négociables)

- Le journal ne contient que les mouvements réels d'espèces ; aucune écriture n'est modifiée ni supprimée.
- Une opération = une seule écriture, au moment de la remise ou de la réception effective.
- Le solde ne peut jamais devenir négatif.
- Une erreur se corrige par une annulation (écriture inverse) avec motif.
- Un écart de caisse est validé avant toute régularisation.
- Toutes les actions sont tracées.

## 3. Reporté en version 2 ou plus

| Fonction reportée | Remplacement en V1 |
|---|---|
| Avances à régulariser (dépôts, reliquat, échéances, relances, litiges) | Une avance se traite comme une **autorisation de sortie** ; l'argent rendu est une **autre entrée** |
| Dérogations, plafond d'encours | — |
| Plafonds par profil, plusieurs niveaux d'approbation, délégations | Un seul Responsable approuve tout |
| Investigation d'écart, décision en plusieurs étapes | Explication du caissier + validation du Responsable |
| Clôture provisoire / définitive, clôtures périodiques | Une clôture par jour ; état mensuel dans les rapports |
| Passation de caisse, comptage inopiné | — |
| Vérification des pièces par QR code, chaînage d'empreintes visible | Contrôle d'intégrité interne conservé, sans écran dédié |
| Remboursement de frais comme opération distincte | Intégré aux **dépenses** |

## 4. Points à arbitrer

| # | Question | Proposition |
|---|---|---|
| V1-01 | Garder la **remise partielle** (décision D-16) ? | Oui : elle ne coûte qu'un champ dans l'écran de remise |
| V1-02 | Le Responsable peut-il aussi saisir des opérations ? | Oui, mais jamais approuver les siennes |
| V1-03 | Billetage obligatoire à la clôture, ou montant total seul ? | Montant total ; billetage facultatif |
