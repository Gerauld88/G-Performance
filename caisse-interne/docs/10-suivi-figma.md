# 10 — Suivi de la réalisation Figma

| Élément | Valeur |
|---|---|
| Fichier Figma | [Caisse interne — Design system & maquettes (v0.1)](https://www.figma.com/design/9kQIdTtnkP8491w15q5ohK) |
| Référence | `09-architecture-ux-ui.md` v0.2 |
| Statut | **En cours — interrompu par la limite d'appels de l'offre Figma Starter** |

## 1. Réalisé

| Élément | Détail |
|---|---|
| Pages | `01 · Fondations et composants` · `02 · Écrans` · `03 · Prototypes et archives` |
| Variables — Primitives | 35 couleurs : `vert-marque`, `orange-marque` (couleurs Bethel), `neutre`, `succes`, `ambre`, `rouge`, `bleu`, `indigo` ; masquées des sélecteurs ; syntaxe web `var(--…)` |
| Variables — Couleurs (mode Clair) | 42 couleurs sémantiques (fonds, bordures, textes, actions, montants, statuts) en alias des primitives, avec portées |
| Variables — Espacements, Rayons | 10 espacements (4 → 64) ; 5 rayons (0, 4, 6, 8, 999) |
| Styles de texte | 13 styles (Inter ; JetBrains Mono pour les empreintes) |
| Styles d'effet | Élévation 1 (menus), Élévation 2 (modales) |
| Marque | **Symbole produit PROVISOIRE** (coffre + pièce, vert et orange Bethel) et **logo produit** (symbole + nom). ⚠️ Le nom affiché dans Figma est encore « Caisse interne » : à remplacer par **CashFlow** dès la levée de la limite d'appels |
| Icônes | 50 composants `Icône/…` (Lucide, licence ISC, trait 1,75, 20 px) |
| Composants | `Bouton` (4 styles × 4 états, propriété Libellé) · `Bouton financier` (Repos, Désactivé, Chargement) · `Badge statut` (7 familles, propriété Libellé) · `Tag sens` (Entrée, Sortie) — tous liés aux variables |
| Archives | Logo Mission Jésus Sauve, écarté à la demande du client |

## 2. Reste à faire (dans l'ordre)

1. Remplacer « Caisse interne » par **CashFlow** dans le logo produit (composant `Marque/Logo produit`) ; renommer le fichier Figma.
2. Vérification visuelle des composants créés (capture non réalisée à cause de la limite).
3. Composants : Champ, Champ montant (avec montant en lettres), Sélecteurs, Zone justificatif, Case à cocher, Choix par cartes, Carte KPI, Élément de menu, Alerte en ligne, Bandeau, Toast, Modales M1–M5, Ligne de tableau, Panneau d'éligibilité, Jauge d'encours, Grille de billetage, Ligne de vie, Circuit d'approbation.
4. Gabarits : Coquille (menu + en-tête), Page liste, Page détail, Page formulaire, Assistant, Visionneuse.
5. Premières maquettes : SCR-01 Connexion, SCR-02 Tableau de bord (caissier), SCR-07 Remise des fonds + modale de confirmation financière.
6. Suite des écrans selon `09` § 15–16, puis prototypes F-01 à F-08.

## 3. Contraintes de l'offre Figma Starter

| Contrainte | Effet | Options |
|---|---|---|
| **3 pages par fichier** | Les 12 pages prévues (doc 09 § 17.1) sont regroupées en 3 pages organisées en sections | Passer à l'offre Professional, ou conserver 3 pages |
| **Limite d'appels de l'outil Figma** | Travail interrompu après la création des composants de base | Passer à une offre payante ; ou reprendre quand la limite se réinitialise ; ou siège « Editor » |
| Siège « View » sur l'équipe | Création possible dans les brouillons uniquement | Vérifier le siège si le fichier doit être partagé en édition |

## 4. Éléments provisoires à remplacer

| Élément | État | Attendu du client |
|---|---|---|
| Nom du produit | ✅ **CashFlow** (sous-titre « Gestion de caisse interne ») — à reporter dans Figma | — |
| Logo du produit | Symbole provisoire (coffre + pièce) | Logo définitif (SVG de préférence) |
| Valeurs des plafonds et délais | Exemples (doc 04 § 5) | Valeurs réelles |
