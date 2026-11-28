# Gestion de Caisse Interne — Document d'architecture initial

| Élément | Valeur |
|---|---|
| Version | 0.1 — Proposition initiale (étape 1) |
| Date | 28/11/2026 |
| Statut | **En attente de validation** |
| Périmètre | Analyse, architecture fonctionnelle et technique, risques, règles de gestion, découpage en modules |
| Hors périmètre de cette étape | Développement, code, maquettes d'interfaces |

### Légende utilisée dans ce document

| Marqueur | Signification |
|---|---|
| ✅ **Confirmé** | Exprimé explicitement dans votre cahier des charges |
| 🟡 **Proposé** | Recommandation de l'architecte, cohérente avec le besoin, **à valider** |
| ❓ **À clarifier** | Ambiguïté ou décision métier qui vous appartient ; aucune option n'a été retenue définitivement |
| ⚠️ **Décision signalée** | Hypothèse prise pour pouvoir avancer, réversible, **à confirmer explicitement** |

---

## Sommaire

1. [Analyse et finalité du projet](#1-analyse-et-finalité-du-projet)
2. [Acteurs et responsabilités](#2-acteurs-et-responsabilités)
3. [Architecture fonctionnelle](#3-architecture-fonctionnelle)
4. [Architecture technique](#4-architecture-technique)
5. [Risques fonctionnels et financiers](#5-risques-fonctionnels-et-financiers)
6. [Règles de gestion indispensables](#6-règles-de-gestion-indispensables)
7. [Modules et sous-modules](#7-modules-et-sous-modules)
8. [Dépendances entre modules](#8-dépendances-entre-modules)
9. [Synthèse : confirmé / à valider](#9-synthèse--confirmé--à-valider)
10. [Ambiguïtés et questions ouvertes](#10-ambiguïtés-et-questions-ouvertes)
11. [Prochaine étape proposée](#11-prochaine-étape-proposée)

---

## 1. Analyse et finalité du projet

### 1.1 Reformulation

Le logiciel est un **registre de trésorerie physique interne** : il tient la comptabilité d'**une seule caisse d'espèces** appartenant à l'entreprise (souvent appelée « petite caisse » ou « caisse de fonctionnement »).

Il ne vend rien, n'encaisse aucun client et ne facture pas. Sa raison d'être est de répondre à tout moment, de façon **prouvable**, à quatre questions :

1. **Combien** y a-t-il en caisse, en théorie (solde calculé), et est-ce conforme au comptage physique ?
2. **Qui** a fait entrer ou sortir de l'argent, **quand**, **pour quoi**, et **qui l'a autorisé** ?
3. **Sur quelle pièce** repose chaque mouvement (justificatif externe ou autorisation interne générée par le logiciel) ?
4. **Qu'est-ce qui a été corrigé ou annulé**, par qui, et pourquoi ?

### 1.2 Finalité

> Remplacer le suivi Excel par un **journal de caisse inaltérable**, dans lequel le solde est une **conséquence mécanique** des opérations validées, jamais une saisie manuelle, et où chaque sortie d'argent est **autorisée, justifiée et traçable** de bout en bout.

### 1.3 Ce que le logiciel apporte par rapport à Excel

| Problème typique avec Excel | Réponse du logiciel |
|---|---|
| Cellules modifiables, lignes supprimables | Journal en ajout seul ; corrections par contre-passation |
| Solde recalculé à la main ou par formule fragile | Solde calculé uniquement à partir des écritures validées |
| Justificatifs papier dispersés | Justificatifs numérisés et rattachés à l'opération |
| Bons de sortie manuscrits, non numérotés | Autorisations générées, numérotées, imprimables, vérifiables |
| Aucune séparation des rôles | Droits par rôle, circuit de validation, séparation des tâches |
| Aucune trace de « qui a changé quoi » | Piste d'audit complète et horodatée |
| Clôture informelle | Clôture formelle avec comptage, écart et verrouillage de la période |

### 1.4 Concept central de conception

Toute l'architecture repose sur une distinction :

- **Les opérations métier** (approvisionnement, dépense, autorisation de sortie, remboursement) ont un **cycle de vie** : elles peuvent être créées, modifiées tant qu'elles sont en brouillon, soumises, approuvées ou rejetées.
- **Le journal de caisse** est un **grand livre en ajout seul** : il ne reçoit une écriture qu'au moment où une opération est **validée** (comptabilisée). Une écriture n'est jamais modifiée ni supprimée.

**Le solde n'est rien d'autre que la somme des écritures du journal.** Cette règle unique garantit à la fois la règle financière fondamentale (« toute opération validée impacte le solde ») et l'interdiction de double comptabilisation (« une opération ⇒ au plus une écriture de comptabilisation »).

---

## 2. Acteurs et responsabilités

### 2.1 Acteurs humains

| Acteur | Responsabilités | Statut |
|---|---|---|
| **Caissier** | Saisit les opérations, joint les justificatifs, remet ou reçoit physiquement les espèces, imprime les autorisations, effectue le comptage de clôture. | ✅ (implicite) |
| **Demandeur / bénéficiaire** | Personne (salarié, prestataire) qui demande une sortie d'argent ou en reçoit. Signe l'autorisation lors de la remise des fonds. | 🟡 Peut être un simple *tiers référencé* sans compte utilisateur (voir Q-05) |
| **Approbateur** (responsable hiérarchique, DAF, gérant) | Approuve ou rejette les demandes de sortie et les approvisionnements selon des plafonds. Valide les annulations et les écarts de clôture. | 🟡 |
| **Contrôleur / auditeur interne** | Consulte tout en lecture, contrôle les rapprochements, exporte les pistes d'audit. Aucun droit de création. | 🟡 |
| **Direction** | Consultation du tableau de bord et des rapports. | 🟡 |
| **Comptable** | Exporte les mouvements vers la comptabilité générale ; peut gérer le plan de catégories et l'imputation comptable. | 🟡 (dépend de Q-11) |
| **Administrateur fonctionnel** | Gère les utilisateurs, les rôles, les paramètres (plafonds, catégories, numérotation, entreprise). **Ne peut pas** saisir ni valider d'opérations financières. | 🟡 |

### 2.2 Acteurs non humains

| Acteur | Rôle |
|---|---|
| **Système** | Calcule le solde, numérote les pièces, horodate, génère les écritures, applique les contrôles, produit les PDF. |
| **Tâches planifiées** | Contrôle quotidien d'intégrité du journal, rappels de clôture, sauvegardes. |
| **Logiciel comptable externe** (optionnel) | Destinataire des exports. |

### 2.3 Principe de séparation des tâches 🟡

C'est le principal levier anti-fraude. Proposition :

| Action | Caissier | Approbateur | Contrôleur | Admin |
|---|:-:|:-:|:-:|:-:|
| Créer une dépense / une demande de sortie | ✔ | ✔ | — | — |
| Approuver une sortie | — | ✔ (si pas l'auteur) | — | — |
| Décaisser (remise physique) | ✔ | — | — | — |
| Annuler une opération validée | Demande | Valide | — | — |
| Clôturer la caisse | Prépare | Valide | Consulte | — |
| Gérer utilisateurs et rôles | — | — | — | ✔ |
| Consulter la piste d'audit | — | Partiel | ✔ | ✔ |

> ⚠️ **Décision signalée** : une même personne ne peut jamais **créer et approuver** la même opération. Dans une petite structure où le gérant fait tout, ce principe peut être assoupli par paramétrage (voir Q-04), avec traçage explicite de l'exception.

---

## 3. Architecture fonctionnelle

### 3.1 Vue d'ensemble

```mermaid
flowchart TB
  subgraph Entrées["Opérations métier (cycle de vie)"]
    APP[Approvisionnements]
    DEP[Dépenses justifiées]
    AUT[Autorisations de sortie]
    REM[Remboursements reçus]
  end

  WF[Circuit de validation<br/>plafonds · approbations]
  COMPTA[Moteur de comptabilisation<br/>1 opération validée ⇒ 1 écriture]
  JOURNAL[(Journal de caisse<br/>ajout seul)]
  SOLDE[Solde calculé]
  ANN[Annulations & corrections<br/>contre-passation]
  CLO[Clôture & rapprochement<br/>comptage · écart · verrouillage]

  APP & DEP & AUT & REM --> WF --> COMPTA --> JOURNAL --> SOLDE
  ANN --> COMPTA
  JOURNAL --> CLO
  SOLDE --> CLO

  DOC[Gestion documentaire<br/>justificatifs · PDF]
  DEP -.-> DOC
  AUT -.-> DOC

  JOURNAL --> REP[Rapports & exports]
  SOLDE --> TDB[Tableau de bord]

  SEC[Sécurité · rôles · permissions]
  AUD[Piste d'audit]
  SEC -.transverse.- WF
  AUD -.transverse.- JOURNAL
```

### 3.2 Cycle de vie d'une opération 🟡

Commun à toutes les opérations, avec des variantes par type :

```mermaid
stateDiagram-v2
  [*] --> Brouillon
  Brouillon --> Soumise : soumettre
  Brouillon --> Abandonnée : supprimer (brouillon uniquement)
  Soumise --> Brouillon : renvoyer pour correction
  Soumise --> Rejetée : rejeter (motif obligatoire)
  Soumise --> Approuvée : approuver
  Approuvée --> Comptabilisée : décaisser / encaisser
  Comptabilisée --> Annulée : contre-passation (motif + validation)
  Rejetée --> [*]
  Abandonnée --> [*]
  Annulée --> [*]
```

| État | Impact sur le solde | Modifiable | Supprimable |
|---|---|---|---|
| Brouillon | Non | Oui | Oui (jamais numérotée définitivement) |
| Soumise | Non | Non (sauf renvoi) | Non |
| Approuvée | Non (mais **engagement** visible) | Non | Non |
| Rejetée | Non | Non | Non (conservée) |
| **Comptabilisée** | **Oui — écriture au journal** | **Jamais** | **Jamais** |
| Annulée | Oui — écriture inverse au journal | Jamais | Jamais |

> ❓ Le mot **« validée »** du cahier des charges peut désigner soit l'**approbation** (accord du responsable), soit la **comptabilisation** (l'argent sort physiquement). Ce document propose que **seule la comptabilisation impacte le solde**, car l'argent n'a quitté la caisse qu'à la remise effective. Voir Q-01 — c'est la question la plus structurante.

### 3.3 Flux par type d'opération

| Opération | Sens | Pièce | Circuit proposé | Statut |
|---|---|---|---|---|
| **Approvisionnement** | + | Pièce de provenance (chèque encaissé, retrait bancaire, remise de la direction) | Saisie caissier → confirmation de réception (éventuellement par un 2e acteur) → comptabilisation | ✅ sens / 🟡 circuit |
| **Dépense justifiée** | − | Justificatif externe obligatoire (facture, reçu, ticket) | Saisie + justificatif → approbation selon plafond → comptabilisation | ✅ sens / 🟡 circuit |
| **Autorisation de sortie** | − | Document **généré par le logiciel**, numéroté, imprimable, signé | Demande → approbation → impression → remise des fonds + signature du bénéficiaire → comptabilisation | ✅ |
| **Remboursement reçu** | + | Reçu de caisse généré par le logiciel | Saisie → comptabilisation à la réception effective | ✅ sens / ❓ définition (Q-02) |
| **Annulation** | Inverse de l'origine | Motif obligatoire, lien vers l'opération d'origine | Demande → validation par un approbateur → écriture inverse | ✅ principe / 🟡 circuit |
| **Écart de clôture** | ± | Procès-verbal de clôture | Constat au comptage → validation → écriture d'ajustement | 🟡 (Q-08) |

### 3.4 Unicité de la comptabilisation des autorisations ✅

Exigence : « l'autorisation est intégrée automatiquement au journal dès sa validation et ne doit pas être comptabilisée une deuxième fois ».

Mécanisme proposé (fonctionnel, sans présumer de l'implémentation) :

1. L'autorisation **est elle-même** l'opération de sortie : il n'existe pas de « dépense » séparée à saisir ensuite.
2. Chaque opération porte un identifiant unique ; le journal n'accepte **qu'une seule écriture de comptabilisation par opération** (contrainte d'unicité forte, au niveau de la base de données).
3. Si un justificatif externe est obtenu **plus tard** pour une sortie autorisée (ex. le bénéficiaire rapporte une facture), il est **rattaché** à l'autorisation existante — il ne crée pas de nouvelle écriture (voir Q-03 sur les avances).
4. Une réimpression produit un **duplicata** marqué comme tel, sans aucun effet comptable.

### 3.5 Clôture et rapprochement 🟡

1. Le caissier lance la clôture d'une période (jour, semaine ou mois — Q-07).
2. Le système fige le **solde théorique** à l'instant T.
3. Le caissier saisit le **comptage physique par billetage** (nombre de billets et pièces par valeur faciale).
4. Le système calcule l'**écart** = physique − théorique.
5. Si écart ≠ 0 : justification obligatoire et validation par un approbateur ; écriture d'écart (Q-08).
6. La période est **verrouillée** : plus aucune écriture ne peut y être datée. Toute correction ultérieure est passée dans la période ouverte, avec référence à l'opération d'origine.
7. Un **procès-verbal de clôture** PDF est généré, signé par le caissier et l'approbateur.
8. Le solde de clôture devient le **solde d'ouverture** de la période suivante.

---

## 4. Architecture technique

### 4.1 Principes directeurs

| Principe | Justification |
|---|---|
| **Application web** (navigateur) | Pas d'installation sur les postes, mise à jour centralisée, accès depuis plusieurs postes. |
| **Monolithe modulaire** (et non microservices) | Une seule caisse, un volume modéré : les microservices ajouteraient de la complexité opérationnelle sans bénéfice. Les modules restent strictement séparés dans le code pour permettre une extraction future. |
| **Base relationnelle transactionnelle** | Les garanties ACID, les contraintes d'unicité et les verrous sont indispensables à l'exactitude financière. |
| **Journal en ajout seul, garanti par la base** | L'interdiction de modifier/supprimer ne doit pas dépendre uniquement du code applicatif. |
| **Montants en décimal exact** | Jamais de nombres à virgule flottante pour de l'argent. |
| **Sécurité par défaut** | Authentification forte, droits minimaux, chiffrement, piste d'audit. |
| **Prêt pour le multi-caisse, sans l'exposer** | Chaque donnée porte un identifiant de caisse dès le départ ; l'interface n'en montre qu'une (voir Q-09). |

### 4.2 Architecture logique

```mermaid
flowchart LR
  U[Navigateur<br/>application web] -->|HTTPS| RP[Reverse proxy<br/>TLS]
  RP --> FE[Front-end<br/>SPA]
  RP --> API[API back-end<br/>monolithe modulaire]
  API --> DB[(Base relationnelle<br/>PostgreSQL)]
  API --> OBJ[(Stockage de fichiers<br/>justificatifs · PDF)]
  API --> PDF[Moteur PDF]
  API --> JOBS[Tâches planifiées<br/>intégrité · rappels · exports]
  API --> IDP[Fournisseur d'identité<br/>local ou SSO]
  JOBS --> DB
  BK[Sauvegardes chiffrées<br/>hors site] --- DB
  BK --- OBJ
```

### 4.3 Pile technologique recommandée 🟡

> ⚠️ **Décision signalée** : ces choix sont des recommandations. Ils dépendent de vos compétences internes, de votre hébergement et de vos contraintes de maintenance (Q-12, Q-13).

| Couche | Recommandation principale | Alternative crédible | Raison |
|---|---|---|---|
| Front-end | **React + TypeScript** (Vite), bibliothèque de composants professionnelle | Vue 3 + TypeScript | Écosystème mature, typage fort, formulaires et tableaux de données riches. |
| Back-end | **TypeScript — NestJS** | Python — Django / Django REST ; C# — ASP.NET Core | Un seul langage front/back, architecture modulaire native, validation, injection de dépendances. Django est une excellente alternative si l'équipe est Python (admin intégré, ORM robuste). |
| Base de données | **PostgreSQL 16+** | — | Type `NUMERIC` exact, contraintes, transactions sérialisables, déclencheurs pour verrouiller le journal, sauvegardes à chaud. |
| Accès données | ORM typé + migrations versionnées | — | Évolution du schéma maîtrisée et traçable. |
| Stockage fichiers | **Stockage objet compatible S3** (MinIO en local, ou fournisseur cloud) | Système de fichiers chiffré | Justificatifs volumineux hors base, empreinte SHA-256 conservée en base. |
| Génération PDF | Rendu HTML → PDF côté serveur (Chromium headless) | Bibliothèque PDF native | Mise en page fidèle des autorisations et rapports, gabarits personnalisables. |
| Export Excel | Génération `.xlsx` côté serveur | — | Formats, totaux et filtres préservés. |
| Authentification | Comptes locaux avec **MFA**, mots de passe hachés (Argon2) ; SSO **OpenID Connect** en option (Keycloak, Microsoft Entra ID, Google) | — | Exigence d'entreprise, intégration à l'annuaire existant. |
| Autorisation | **RBAC** (rôles → permissions fines) + règles métier (plafonds, séparation des tâches) | — | Les droits ne suffisent pas : « peut approuver » dépend aussi du montant et de l'auteur. |
| Tâches de fond | File de tâches légère adossée à PostgreSQL | Redis + file de messages | Pas de composant supplémentaire au démarrage. |
| Déploiement | **Conteneurs Docker** (Compose au départ) | Kubernetes si croissance | Installation reproductible sur site ou dans le cloud. |
| Observabilité | Journaux structurés, métriques, alertes | — | Détection rapide d'incidents. |
| Tests | Tests unitaires des règles de gestion, tests d'intégration sur base réelle, tests de bout en bout | — | Les règles financières doivent être couvertes à 100 %. |

### 4.4 Mécanismes techniques garantissant l'intégrité financière 🟡

| Exigence | Mécanisme |
|---|---|
| Journal inaltérable | Déclencheur de base refusant `UPDATE`/`DELETE` sur la table du journal ; compte applicatif sans ce droit. |
| Pas de double comptabilisation | Contrainte d'unicité « (opération, type d'écriture) » au niveau de la base ; clés d'idempotence sur les appels API. |
| Pas de solde négatif (si retenu) | Contrôle dans la **même transaction** que l'écriture, avec verrou sur la caisse, pour éviter que deux sorties simultanées ne passent toutes deux. |
| Détection de falsification | **Chaînage par empreinte** : chaque écriture contient le hachage de la précédente ; contrôle quotidien automatique. |
| Numérotation sans trou | Compteur transactionnel par type de pièce et par exercice, attribué à la soumission ou à la comptabilisation (Q-10). |
| Exactitude des montants | Montants stockés en `NUMERIC(18,2)` (ou en unités entières selon la devise), arrondis explicites et documentés. |
| Performance du solde | Solde = somme du journal ; **solde de clôture figé** à chaque clôture pour ne sommer que la période ouverte. |
| Horodatage fiable | Horloge serveur (UTC en base, affichage dans le fuseau de l'entreprise) ; jamais l'horloge du poste client. |
| Intégrité des justificatifs | Empreinte SHA-256 à l'import ; fichier immuable après comptabilisation ; détection d'un même fichier joint à deux opérations. |

### 4.5 Sécurité et conformité 🟡

- HTTPS obligatoire, en-têtes de sécurité, protection CSRF/XSS, limitation des tentatives de connexion.
- Chiffrement des sauvegardes ; sauvegarde quotidienne + rétention ; **tests de restauration** planifiés.
- Expiration de session, verrouillage après inactivité.
- Piste d'audit séparée : qui, quoi, quand, depuis où, valeurs avant/après.
- Durée de conservation des données et pièces conforme au droit applicable (❓ Q-14).
- Protection des données personnelles (bénéficiaires) conforme à la réglementation locale.

### 4.6 Évolutivité anticipée (non incluse au départ)

Multi-caisse, multi-site, multi-devise, application mobile de saisie de justificatifs (photo), intégration bancaire, export comptable automatisé, signature électronique des autorisations. L'architecture ne les empêche pas ; elles ne sont **pas** dans le périmètre initial.

---

## 5. Risques fonctionnels et financiers

### 5.1 Registre des risques

| # | Risque | Type | Gravité | Mesures proposées |
|---|---|---|---|---|
| R-01 | **Double comptabilisation** d'une sortie (autorisation + dépense saisie en plus) | Financier | Critique | L'autorisation **est** l'opération ; unicité en base ; rattachement des justificatifs a posteriori sans écriture. |
| R-02 | **Fraude interne** : le caissier crée et valide ses propres sorties | Financier | Critique | Séparation des tâches, plafonds, approbation obligatoire, signature du bénéficiaire. |
| R-03 | **Modification a posteriori** d'une opération validée | Financier / légal | Critique | Journal en ajout seul garanti par la base, chaînage d'empreintes, correction uniquement par contre-passation. |
| R-04 | **Écart non expliqué** entre solde théorique et physique | Financier | Élevée | Clôtures fréquentes, comptage par billetage, justification et validation des écarts. |
| R-05 | **Solde négatif** (sortie supérieure aux fonds disponibles) | Financier | Élevée | Contrôle bloquant transactionnel (Q-06). |
| R-06 | **Sorties simultanées** dépassant le solde (concurrence) | Technique / financier | Élevée | Verrou transactionnel sur la caisse. |
| R-07 | **Justificatif réutilisé** pour deux dépenses, ou falsifié | Financier | Élevée | Empreinte de fichier, alerte de doublon (même fournisseur + n° + montant), contrôle par l'approbateur. |
| R-08 | **Autorisation imprimée falsifiée** ou réutilisée | Financier | Moyenne | Numéro unique, QR code de vérification, mention « DUPLICATA » sur les réimpressions, statut consultable. |
| R-09 | **Antidatage** d'opérations | Financier / audit | Moyenne | Date de saisie systématique distincte de la date d'opération ; écart de dates limité par paramétrage ; interdiction dans une période clôturée. |
| R-10 | **Solde d'ouverture erroné** lors de la reprise depuis Excel | Financier | Élevée | Reprise par une écriture d'ouverture unique, validée par la direction après comptage physique. |
| R-11 | **Annulations abusives** pour masquer des mouvements | Financier | Moyenne | Motif obligatoire, validation par un tiers, rapport dédié des annulations. |
| R-12 | **Avances jamais régularisées** (argent sorti sans justification finale) | Financier | Élevée | Suivi des avances en cours, relances, ancienneté (dépend de Q-03). |
| R-13 | **Perte de données** (panne, rançongiciel) | Technique | Critique | Sauvegardes chiffrées hors site, tests de restauration, plan de reprise. |
| R-14 | **Accès non autorisé** / compte partagé | Sécurité | Élevée | Comptes nominatifs obligatoires, MFA, journal des connexions. |
| R-15 | **Erreurs d'arrondi** | Technique | Moyenne | Décimal exact, pas de flottants. |
| R-16 | **Non-adoption** : retour à Excel en parallèle | Organisationnel | Élevée | Ergonomie simple, formation, période de double run limitée, abandon formel d'Excel. |
| R-17 | **Dépendance à une seule personne** (caissier absent) | Organisationnel | Moyenne | Rôle de suppléant, passation de caisse formalisée (Q-15). |
| R-18 | **Non-conformité** des durées de conservation ou des pièces | Légal | Moyenne | Paramétrage de la conservation, archivage, avis de votre expert-comptable (Q-14). |

---

## 6. Règles de gestion indispensables

> Les règles marquées ✅ découlent directement de votre cahier des charges ; les autres sont proposées 🟡 et doivent être validées.

### 6.1 Solde et journal

| Code | Règle | Statut |
|---|---|---|
| RG-01 | Le solde de caisse est **exclusivement calculé** à partir des écritures du journal. Il n'est jamais saisi. | ✅ |
| RG-02 | Toute opération **comptabilisée** génère automatiquement **une et une seule** écriture au journal. | ✅ |
| RG-03 | Sens des écritures : approvisionnement (+), dépense (−), autorisation de sortie (−), remboursement reçu (+), annulation (inverse de l'origine). | ✅ |
| RG-04 | Une écriture du journal n'est **jamais** modifiée ni supprimée. | ✅ |
| RG-05 | Le journal est chronologique ; chaque écriture porte : n° séquentiel, date d'opération, date/heure de saisie, type, montant, sens, solde après écriture, opération d'origine, utilisateur. | 🟡 |
| RG-06 | Le solde ne peut pas devenir négatif ; toute sortie supérieure au solde disponible est refusée. | 🟡 (Q-06) |
| RG-07 | Le montant d'une opération est strictement positif ; le sens est déterminé par le type, jamais par un signe saisi. | 🟡 |

### 6.2 Opérations

| Code | Règle | Statut |
|---|---|---|
| RG-10 | Une opération en brouillon peut être modifiée ou supprimée par son auteur ; elle n'a aucun effet sur le solde. | 🟡 |
| RG-11 | À partir de la soumission, une opération ne peut plus être supprimée ; elle est rejetée, annulée ou comptabilisée. | ✅ (« jamais supprimée ») |
| RG-12 | Une dépense justifiée ne peut être comptabilisée sans au moins un justificatif joint. | ✅ |
| RG-13 | Une autorisation de sortie est générée par le logiciel, numérotée, imprimable ; elle ne requiert pas de justificatif externe. | ✅ |
| RG-14 | Une autorisation de sortie est comptabilisée **une seule fois** ; toute pièce ultérieure lui est rattachée sans nouvelle écriture. | ✅ |
| RG-15 | Toute réimpression d'une pièce porte la mention « DUPLICATA », la date de réimpression et l'utilisateur. | 🟡 |
| RG-16 | Un remboursement n'impacte le solde qu'à la **réception effective** des fonds. | ✅ |
| RG-17 | Chaque opération porte obligatoirement : date, montant, motif/libellé, catégorie, bénéficiaire ou provenance. | 🟡 |
| RG-18 | La date d'opération ne peut pas être postérieure à la date du jour, ni antérieure à la dernière clôture. | 🟡 |
| RG-19 | Alerte en cas de doublon probable (même bénéficiaire, même montant, même jour ; même n° de facture fournisseur). | 🟡 |

### 6.3 Validation et autorisations

| Code | Règle | Statut |
|---|---|---|
| RG-20 | L'auteur d'une opération ne peut pas l'approuver lui-même. | 🟡 (Q-04) |
| RG-21 | Les sorties sont soumises à des **plafonds** : sous le seuil S1, approbation simple ; au-delà, approbation d'un niveau supérieur ; au-delà de S2, double approbation. | 🟡 (Q-05) |
| RG-22 | Tout rejet exige un motif. | 🟡 |
| RG-23 | Une autorisation de sortie doit porter la signature du bénéficiaire lors de la remise des fonds (papier ou confirmation dans le logiciel). | 🟡 |
| RG-24 | Une autorisation approuvée mais non décaissée expire après N jours. | 🟡 |

### 6.4 Annulations et corrections

| Code | Règle | Statut |
|---|---|---|
| RG-30 | Une opération comptabilisée ne peut être annulée que par une **écriture inverse** de même montant, liée à l'origine. | ✅ |
| RG-31 | L'annulation exige un **motif** et enregistre l'**utilisateur responsable**. | ✅ |
| RG-32 | L'annulation est validée par un utilisateur différent du demandeur. | 🟡 |
| RG-33 | Une opération ne peut être annulée qu'une fois ; une annulation ne peut pas être annulée (on ressaisit une nouvelle opération). | 🟡 |
| RG-34 | Une **correction** (ex. erreur de montant) = annulation de l'origine + nouvelle opération correcte, les deux liées. | 🟡 |
| RG-35 | L'annulation d'une opération d'une période clôturée est datée dans la période ouverte. | 🟡 |

### 6.5 Clôture et rapprochement

| Code | Règle | Statut |
|---|---|---|
| RG-40 | Une clôture fige le solde théorique, enregistre le comptage physique par billetage et calcule l'écart. | 🟡 |
| RG-41 | Tout écart non nul exige une justification et une validation. | 🟡 |
| RG-42 | Une période clôturée est verrouillée : aucune écriture ne peut y être datée. | 🟡 |
| RG-43 | Le solde de clôture devient le solde d'ouverture de la période suivante. | 🟡 |
| RG-44 | Aucune clôture n'est possible s'il reste des opérations « approuvées non décaissées » non traitées (à confirmer). | 🟡 |
| RG-45 | La reprise depuis Excel se fait par une écriture d'ouverture unique, validée après comptage physique. | 🟡 |

### 6.6 Traçabilité et sécurité

| Code | Règle | Statut |
|---|---|---|
| RG-50 | Toute action (création, modification de brouillon, soumission, approbation, rejet, comptabilisation, annulation, impression, export, connexion) est tracée : qui, quand, quoi, valeurs avant/après. | ✅ (traçabilité complète) |
| RG-51 | Les comptes sont nominatifs ; aucun compte partagé. | 🟡 |
| RG-52 | Un utilisateur désactivé reste visible dans l'historique ; il n'est jamais supprimé. | 🟡 |
| RG-53 | Les pièces sont numérotées séquentiellement, sans trou, par type et par exercice (ex. `AS-2026-000123`). | 🟡 (Q-10) |
| RG-54 | Un justificatif ne peut plus être retiré ni remplacé après comptabilisation ; seul un ajout complémentaire est permis. | 🟡 |

---

## 7. Modules et sous-modules

| Code | Module | Sous-modules | Statut |
|---|---|---|---|
| **M01** | **Sécurité & utilisateurs** | Authentification (local, MFA, SSO optionnel) · Gestion des utilisateurs · Rôles et permissions · Séparation des tâches · Sessions et politique de mots de passe | ✅ |
| **M02** | **Paramétrage & référentiels** | Fiche entreprise (logo, mentions pour les PDF) · Caisse (devise, solde d'ouverture) · Catégories de dépenses · Tiers (bénéficiaires, fournisseurs, provenances) · Plafonds et niveaux d'approbation · Séquences de numérotation · Exercices et périodes · Modèles d'impression | 🟡 (nécessaire aux autres modules) |
| **M03** | **Approvisionnements** | Saisie · Confirmation de réception · Pièce de provenance · Historique | ✅ |
| **M04** | **Dépenses justifiées** | Saisie · Pièces jointes · Imputation (catégorie, centre de coût) · Détection de doublons · Historique | ✅ |
| **M05** | **Autorisations de sortie** | Demande · Approbation · Génération et impression PDF (n°, QR code, zones de signature) · Remise des fonds et signature du bénéficiaire · Rattachement de pièces a posteriori · Expiration · Vérification par QR code | ✅ |
| **M06** | **Remboursements** | Saisie · Lien vers l'opération ou l'avance d'origine (selon Q-02/Q-03) · Reçu de caisse PDF | ✅ |
| **M07** | **Circuit de validation** (transverse) | Moteur d'états · Règles de plafond · Files « à approuver » · Délégation en cas d'absence · Historique des décisions | 🟡 |
| **M08** | **Journal de caisse & solde** (noyau) | Moteur de comptabilisation · Journal chronologique · Calcul du solde · Chaînage d'intégrité · Contrôle d'intégrité planifié | ✅ |
| **M09** | **Annulations & corrections** | Demande d'annulation · Validation · Contre-passation · Correction (annulation + ressaisie liées) · Rapport des annulations | ✅ |
| **M10** | **Clôture & rapprochement** | Comptage par billetage · Calcul de l'écart · Justification et validation · Verrouillage de période · Procès-verbal PDF · Historique des clôtures · Passation de caisse (Q-15) | ✅ |
| **M11** | **Gestion documentaire** (transverse) | Import et stockage sécurisé · Empreinte et immutabilité · Visionneuse · Moteur de génération PDF · Gestion des duplicatas | 🟡 (support de M04, M05, M10, M12) |
| **M12** | **Rapports & exports** | Journal sur période · Brouillard de caisse · Dépenses par catégorie / bénéficiaire / période · Autorisations en cours · Avances non régularisées · Écarts de clôture · Annulations · Export PDF/Excel · Export comptable (Q-11) | ✅ |
| **M13** | **Tableau de bord** | Solde en temps réel · Entrées/sorties de la période · Engagements (approuvé non décaissé) · Actions en attente · Alertes (seuil bas, clôture en retard, écarts) · Graphiques de tendance | ✅ |
| **M14** | **Piste d'audit** (transverse) | Journal des actions · Journal des connexions · Consultation filtrée · Export pour audit | ✅ |
| **M15** | **Notifications** | Alertes dans l'application · Courriels (demande à approuver, seuil bas, clôture due) | 🟡 à valider |
| **M16** | **Administration technique** | Sauvegardes et restauration · Supervision · Reprise des données Excel | 🟡 |

---

## 8. Dépendances entre modules

### 8.1 Graphe de dépendances

```mermaid
flowchart BT
  M01[M01 Sécurité & utilisateurs]
  M14[M14 Piste d'audit]
  M02[M02 Paramétrage & référentiels]
  M11[M11 Gestion documentaire]
  M08[M08 Journal & solde]
  M07[M07 Circuit de validation]
  M03[M03 Approvisionnements]
  M04[M04 Dépenses]
  M05[M05 Autorisations de sortie]
  M06[M06 Remboursements]
  M09[M09 Annulations]
  M10[M10 Clôture]
  M12[M12 Rapports & exports]
  M13[M13 Tableau de bord]
  M15[M15 Notifications]

  M14 --> M01
  M02 --> M01
  M08 --> M02
  M07 --> M02
  M11 --> M01
  M03 --> M07 & M08
  M04 --> M07 & M08 & M11
  M05 --> M07 & M08 & M11
  M06 --> M07 & M08 & M11
  M09 --> M07 & M08
  M10 --> M08 & M11
  M12 --> M08 & M10 & M11
  M13 --> M08 & M07
  M15 --> M07 & M10
```

*(La flèche signifie « dépend de ».)*

### 8.2 Lecture des dépendances

| Niveau | Modules | Commentaire |
|---|---|---|
| **Fondations** | M01, M14, M02 | Aucun mouvement ne peut exister sans utilisateur identifié, sans trace et sans paramétrage (caisse, catégories, numérotation). |
| **Noyau** | M08, M07, M11 | Le journal est la pièce maîtresse : **tous** les modules financiers écrivent par lui et **uniquement** par lui. Le circuit de validation et la gestion documentaire sont des services partagés. |
| **Opérations** | M03, M04, M05, M06, M09 | Indépendants entre eux ; chacun s'appuie sur le noyau. M09 doit connaître tous les types d'opérations annulables. M06 peut dépendre de M05 si les remboursements soldent des avances (Q-03). |
| **Contrôle** | M10 | Dépend du journal ; il **contraint** en retour toutes les opérations (verrouillage de période). |
| **Restitution** | M12, M13, M15 | Lecture seule sur le journal et les opérations. |

### 8.3 Règle d'architecture structurante

> Aucun module, en dehors de **M08**, n'a le droit d'écrire dans le journal ou de calculer le solde. Les modules d'opérations **demandent** une comptabilisation au moteur de M08, qui applique les contrôles (solde suffisant, période ouverte, unicité) dans une transaction unique.

### 8.4 Ordre de réalisation suggéré 🟡

| Lot | Contenu | Résultat livrable |
|---|---|---|
| Lot 0 | M01, M14, M02 (minimal), M16 (sauvegardes) | Socle sécurisé et paramétré |
| Lot 1 | M08, M03, M04, M11 | Approvisionner, dépenser avec justificatif, solde fiable |
| Lot 2 | M07, M05 | Circuit d'approbation et autorisations de sortie imprimables |
| Lot 3 | M09, M06 | Annulations tracées, remboursements |
| Lot 4 | M10 | Clôture, rapprochement, verrouillage |
| Lot 5 | M12, M13, M15 | Rapports, exports, tableau de bord, notifications |
| Lot 6 | Reprise Excel, recette, formation, mise en production | Bascule |

> Le tableau de bord (fonctionnalité n° 1 de votre liste) arrive en dernier car il ne fait qu'afficher les données des autres modules ; une version simple « solde courant » peut être livrée dès le Lot 1.

---

## 9. Synthèse : confirmé / à valider

### 9.1 Fonctionnalités confirmées ✅

Tableau de bord · Approvisionnements · Dépenses avec justificatifs · Autorisations de sortie générées, imprimables, intégrées au journal à la validation et comptabilisées une seule fois · Remboursements reçus · Annulations par écriture inverse avec motif et utilisateur · Journal chronologique · Solde automatique · Clôture et rapprochement · Rapports et états · Utilisateurs et permissions · Impression et export PDF/Excel · Interdiction de suppression des opérations validées · Une seule caisse.

### 9.2 Propositions à valider 🟡

| Proposition | Section |
|---|---|
| Distinction approbation / comptabilisation ; seule la comptabilisation impacte le solde | 3.2 |
| Cycle de vie commun Brouillon → Soumise → Approuvée → Comptabilisée → (Annulée) | 3.2 |
| Séparation des tâches et rôles proposés | 2 |
| Plafonds d'approbation à plusieurs niveaux | RG-21 |
| Interdiction du solde négatif | RG-06 |
| Comptage par billetage et écriture d'écart à la clôture | 3.5 |
| Verrouillage des périodes clôturées | RG-42 |
| Numérotation séquentielle sans trou par type et exercice | RG-53 |
| QR code de vérification sur les autorisations | M05 |
| Chaînage d'empreintes du journal | 4.4 |
| Notifications par courriel | M15 |
| Pile technique (React / NestJS / PostgreSQL / stockage S3) | 4.3 |
| Conception prête pour le multi-caisse sans l'exposer | 4.1 |

### 9.3 Décisions signalées ⚠️

1. Seule la **comptabilisation** (remise ou réception effective des fonds) impacte le solde, pas la simple approbation.
2. Un auteur ne peut pas approuver sa propre opération.
3. L'autorisation de sortie **est** l'opération de sortie (pas de dépense à saisir en plus).
4. Une correction = annulation + ressaisie ; aucune modification d'une opération comptabilisée.
5. Choix d'une application web en monolithe modulaire.

---

## 10. Ambiguïtés et questions ouvertes

> Ces questions conditionnent la conception détaillée de l'étape suivante. Les plus structurantes sont en tête.

| # | Question | Pourquoi c'est important | Options |
|---|---|---|---|
| **Q-01** | Que signifie « **validée** » : l'accord du responsable, ou la remise effective de l'argent ? | Détermine le moment où le solde est impacté. | (a) Approbation = impact immédiat · (b) **Recommandé** : approbation puis décaissement, impact au décaissement |
| **Q-02** | Qu'est-ce qu'un « **remboursement** » dans votre organisation ? | Le cahier des charges le traite comme une **entrée**. Mais le mot désigne souvent l'inverse (rembourser un salarié qui a avancé de sa poche = **sortie**). | (a) Retour d'une avance non consommée · (b) Remboursement d'un prêt/avance sur salaire · (c) Trop-perçu restitué · (d) Remboursement à un salarié (sortie) — à traiter comme une dépense ? |
| **Q-03** | Une autorisation de sortie est-elle une **dépense définitive** ou une **avance à justifier** (ex. argent remis pour faire des achats, avec retour de factures et de la monnaie) ? | Si c'est une avance, il faut un suivi des avances ouvertes, leur régularisation et le retour du reliquat — sans double comptabilisation. | (a) Toujours définitive · (b) Toujours avance · (c) **Les deux**, au choix lors de la création |
| **Q-04** | La séparation des tâches est-elle applicable chez vous (nombre d'utilisateurs) ? Le gérant peut-il saisir et approuver ? | Taille de l'équipe vs. contrôle interne. | Stricte · Assouplie avec traçage · Paramétrable |
| **Q-05** | Quels sont les **niveaux et plafonds** d'approbation ? Les bénéficiaires doivent-ils avoir un compte dans le logiciel pour faire leurs demandes, ou le caissier saisit-il pour eux ? | Conception du circuit et des rôles. | À définir avec montants |
| **Q-06** | Le **solde négatif** doit-il être interdit, autorisé avec alerte, ou autorisé sur dérogation ? Faut-il un **seuil bas** d'alerte pour déclencher un approvisionnement ? | Contrôle bloquant. | Interdit (recommandé) · Dérogation tracée |
| **Q-07** | **Fréquence** de clôture : quotidienne, hebdomadaire, mensuelle ? Obligatoire ou à la demande ? | Verrouillage et contrôle. | Quotidienne recommandée si les mouvements sont fréquents |
| **Q-08** | Comment traiter un **écart de caisse** ? Écriture d'ajustement automatique (manquant/excédent) après validation, ou simple constat sans impact sur le solde ? | Le solde théorique doit-il être recalé sur le physique ? | (a) **Recommandé** : écriture d'écart validée · (b) Constat seulement |
| **Q-09** | Une seule caisse **définitivement**, ou une évolution vers plusieurs caisses/sites est-elle envisageable ? | Coût de conception très différent si l'on doit l'ajouter plus tard. | Proposé : préparé techniquement, non exposé |
| **Q-10** | Exigences de **numérotation** : format, remise à zéro annuelle, numéro attribué à la soumission ou à la comptabilisation ? | Les brouillons abandonnés ne doivent pas créer de trous. | Proposé : numéro définitif à la soumission |
| **Q-11** | Faut-il un lien avec la **comptabilité générale** (compte 57 « Caisse », imputation sur comptes de charges, export vers un logiciel précis) ? | Conditionne le paramétrage des catégories et les exports. | Aucun · Export Excel · Export au format du logiciel comptable |
| **Q-12** | **Hébergement** : serveur interne (sur site) ou cloud ? Connexion internet fiable ? | Architecture de déploiement, sauvegardes. | Sur site · Cloud · Hybride |
| **Q-13** | **Devise** utilisée, et besoin éventuel de plusieurs devises ? Nombre de décimales ? | Format des montants, billetage (valeurs faciales). | Une devise (recommandé au départ) |
| **Q-14** | Pays / **cadre légal et comptable** applicable (ex. OHADA, PCG français…) et durée de conservation des pièces ? | Conformité, archivage, mentions obligatoires. | À préciser avec votre expert-comptable |
| **Q-15** | Faut-il gérer la **passation de caisse** (changement de caissier, congé) avec comptage contradictoire ? | Responsabilité du caissier sur les fonds. | Oui recommandé |
| **Q-16** | Nombre d'utilisateurs, volume de mouvements par mois, nombre de postes ? | Dimensionnement, licences éventuelles. | — |
| **Q-17** | Langue(s) de l'interface et des documents imprimés ? Mentions obligatoires sur l'autorisation de sortie (signatures requises, cachet) ? | Modèles d'impression. | Français par défaut |
| **Q-18** | Les justificatifs papier doivent-ils être **numérisés** obligatoirement, ou une simple référence au classeur papier suffit-elle ? | Charge de travail du caissier vs. traçabilité. | Numérisation obligatoire recommandée |

---

## 11. Prochaine étape proposée

Après votre validation et vos réponses aux questions de la section 10 (en priorité **Q-01, Q-02, Q-03, Q-06, Q-08**), l'étape 2 pourrait porter sur :

1. Le **modèle de données conceptuel** (entités, relations, états).
2. Les **cas d'utilisation détaillés** et les diagrammes de séquence des flux critiques (autorisation de sortie, annulation, clôture).
3. La **matrice complète des permissions** par rôle.
4. Les **spécifications des documents imprimés** (autorisation de sortie, reçu, procès-verbal de clôture).
5. Le **catalogue des rapports** avec leurs colonnes et filtres.

> **Aucun développement ne sera engagé avant votre validation.**
