# Rapports des missions d’interface — décembre 2026

Branche : `build/nexora-foundation`. Aucun backend ni service externe n’a été connecté. Toutes les données affichées restent des exemples fictifs signalés comme tels.

## Mission 1 — Interface générale et pages complémentaires

### Pages vérifiées ou créées

| Page | Adresse | État |
| --- | --- | --- |
| Accueil | `#` | Créée (rubriques, dernières annonces, recherche, conseils de sécurité) |
| Découvrir | `#decouvrir` | Revue : toutes les annonces, filtres par type et localisation, profils de démonstration conservés |
| Emplois et stages | `#emplois` | Revue (ancien « Emplois & offres ») |
| Universités et formations | `#universites` | Revue (ancien « Universités ») : établissements + formations et opportunités universitaires |
| Bourses | `#bourses` | Créée |
| Services et ventes | `#services-ventes` | Créée |
| Locations | `#locations` | Créée |
| Partenariats et projets | `#partenariats-projets` | Créée |
| Événements | `#evenements` | Créée |
| Fiche détaillée | `#opportunite/<id>` | Revue : informations propres au type, date limite, lien vers la rubrique |
| Aide et FAQ | `#aide` | Créée (ancien « Centre d’aide », vide) |
| Contact | `#contact` | Créée : formulaire validé, rien n’est envoyé |
| Conditions d’utilisation | `#conditions` | Créée : document de travail non en vigueur |
| Politique de confidentialité | `#confidentialite` | Créée : document de travail non en vigueur |
| Messages, Favoris, Mon profil | inchangées dans leur fonctionnement | Revues (lisibilité, mobile) |

### Problèmes corrigés

- Illustration de l’accueil qui débordait et recouvrait le titre sur Android (360 px).
- Liste des conversations qui défilait horizontalement sur mobile : elle est maintenant verticale.
- Textes de 8 à 10 px difficiles à lire : tailles minimales relevées (11 à 15 px) et contrastes renforcés.
- Pastille « Toute la RDC » de l’en-tête, purement décorative et trompeuse : retirée.
- Favicon manquant (erreur 404 dans la console) : ajouté.
- Écran blanc pendant le chargement : message « Chargement de NEXORA… » et message si JavaScript est désactivé.
- Une erreur d’affichage n’affiche plus une page blanche : écran d’erreur avec bouton de rechargement.
- Menu mobile : bouton de fermeture, défilement interne, blocage du défilement de la page derrière.
- Barre de navigation en bas d’écran sur mobile (Accueil, Découvrir, Publier, Messages, Profil).
- Lien d’évitement « Aller au contenu », titres d’onglet par page, rôles et libellés ARIA complétés.
- Filtres : bouton « Réinitialiser » désactivé quand rien n’est filtré, bouton de réinitialisation dans l’état sans résultat.
- Les filtres de chaque rubrique sont conservés en revenant d’une fiche détaillée.
- Pied de page avec liens vers Aide, Contact, Conditions et Confidentialité.
- Recherche : tous les mots doivent correspondre, dans n’importe quel ordre, sans tenir compte des accents.
- Noms d’organisations pouvant ressembler à des structures réelles renommés avec « Démo » (« Hub Démo Kivu », « Programme Démo Avenir RDC »).

### Limites

- Les annonces, établissements et profils restent fictifs ; les villes proposées sont celles des exemples.
- Contact, connexion, publication, favoris et profil restent des démonstrations locales.
- Les conditions et la politique de confidentialité doivent être complétées et validées juridiquement.

## Mission 2 — Publications, catégories et recherche

### Publications

- 11 types d’annonce, chacun avec ses propres champs (`src/publicationTypes.js`) : Emploi (type de contrat, rémunération, horaires), Stage (domaine, durée, indemnité), Bourse (niveau, couverture, éligibilité, échéance obligatoire), Formation (durée, format, coût), Opportunité universitaire (nature, niveau, établissement obligatoire), Service (type, zone, tarif), Vente (type de produit, prix, état), Location (bien, loyer, durée minimale), Partenariat (type, apport), Projet et collaboration (type, compétences, engagement), Événement (type, date, lieu, participation).
- Champs communs : je propose / je recherche, titre, description, organisation ou auteur, province, ville, établissement facultatif, échéance, conditions et informations complémentaires. La date de publication est fixée au moment de la publication (côté serveur, plus tard).
- Pièces jointes : non prévues, le formulaire l’indique.
- Validation (`src/publicationForm.js`) : mode brouillon (titre seul) ou soumission (tous les champs obligatoires), listes fermées, dates passées refusées, échéance avant la date d’un événement, numéros de téléphone refusés dans tous les textes.
- Statuts (`src/publicationStatus.js`) : Brouillon, En attente, Publié, Refusé, Expiré, avec transitions contrôlées. Une annonce publiée dont l’échéance est passée devient « Expiré ».
- Page « Mes annonces » (`#mes-annonces`) : créer, modifier, soumettre, retirer la soumission, prévisualiser, supprimer (avec confirmation). Les annonces restent dans la session (`src/localPublications.js`) ; rien n’est envoyé.
- Fiche détaillée : statut, échéance passée signalée, informations complémentaires, sections vides masquées.

### Recherche et découverte

- Mots-clés sans accents, plusieurs mots dans n’importe quel ordre, y compris dans les champs propres (prix, lieu…).
- Filtres combinables : province (26), ville (chef-lieu et villes principales de la province, `src/drcGeography.js`), catégorie, type d’opportunité, université ou établissement, affichage des annonces expirées.
- Réinitialisation avec nombre de filtres actifs, état sans résultat avec bouton de réinitialisation, lien « n expirées masquées ».
- Recherche d’établissements et de profils étudiants désormais insensible aux accents.

### Limites

- Aucune modération réelle : une annonce soumise reste « En attente » ; « Publié » et « Refusé » dépendront du backend.
- Les villes listées sont un point de départ (chefs-lieux et villes principales) ; la saisie libre d’une autre localité reste possible dans le formulaire.
- Aucune modification de base de données ni de politique SQL.

## Mission 3 — Profils, favoris, notifications et tableau de bord

### Profils (`src/simpleProfile.js`, page « Mon profil »)

- Obligatoires (5) : nom affiché, province, ville, filière, ce que tu recherches.
- Facultatifs : établissement, situation actuelle (liste simple), compétences ou centres d’intérêt (120 caractères), présentation courte (280 caractères).
- Visibilité : Public, Membres connectés ou Privé (par défaut). Ville et établissement masqués par défaut.
- Aperçu « Ce que les autres verraient » (`publicProfileView`) : aucune coordonnée, jamais d’e-mail ni de numéro. Les numéros sont refusés dans tous les champs.
- Pas de CV, pas de document, pas d’expérience détaillée.

### Favoris (`src/favorites.js`)

- Enregistrements `{ opportunityId, savedAt }`, prêts pour une future table (utilisateur, annonce, date, couple unique).
- Ajout sans doublon, retrait, « Tout retirer », tri du plus récent, état vide.

### Notifications (`src/notifications.js`, page `#notifications`)

- Types : Réponses, Messages, Publications, Changements de statut, Alertes importantes, Informations.
- Lu / non lu pour chaque notification, « Tout marquer comme lu », filtre par type, filtre « non lues seulement », suppression, badge synchronisé.
- Créées par les actions de la session (profil, brouillon, soumission, retrait). Une alerte de sécurité générale est présente au démarrage. Les réponses et messages reçus dépendront de la messagerie réelle.

### Tableau de bord (`src/pages/PersonalPages.tsx`, page `#tableau-de-bord`)

- Compteurs (annonces, favoris, non lues), accès rapides, profil et taux de remplissage indicatif, annonces par statut, favoris, notifications, activités récentes (`src/activity.js`).
- Sur Android, l’onglet du bas « Mon espace » ouvre le tableau de bord et reste actif sur Profil, Mes annonces, Favoris et Notifications.

### Limites

- Rien n’est sauvegardé : tout disparaît au rechargement, et chaque page le dit.
- Pas de notifications push, SMS ni e-mail.
- « Membres connectés » n’a d’effet réel qu’avec de vrais comptes.

## Mission 4 — Messagerie et parcours utilisateurs

### Messagerie (`src/messaging.js`, `src/pages/MessagingPage.tsx`)

- Liste triée par activité la plus récente, recherche sans accents, état vide, état « aucune conversation trouvée ».
- Messages datés, regroupés par jour (« Aujourd’hui », « Hier », date) en ordre chronologique, avec l’heure.
- États envoyé / reçu / lu **non affichés** : aucun serveur ne les fournit. Les messages de l’utilisateur portent la mention « aperçu local, non envoyé ».
- Mobile : la liste, puis la discussion en plein écran avec un bouton retour.
- Blocage avec confirmation (saisie désactivée, déblocage possible). Signalement avec motif obligatoire, précisions facultatives sans numéro, option de blocage, mention claire qu’aucune équipe ne le reçoit encore.
- Les numéros restent masqués dans les messages et refusés dans les signalements.

### Parcours vérifiés

| Parcours | Résultat |
| --- | --- |
| Inscription | E-mail, mot de passe (8 caractères, une lettre, un chiffre), confirmation, acceptation des conditions ; message « aucun compte n’a été créé », lien vers le profil simple |
| Connexion | Validation, message « aucune connexion n’a lieu » |
| Mot de passe oublié | Nouveau mode ; réponse identique que l’adresse existe ou non, « aucun e-mail n’est envoyé » |
| Création du profil | Mission 3 |
| Publication, modification, suppression d’une annonce | Mission 2, retestés |
| Candidature ou demande de contact | Bouton sur la fiche (« Préparer ma candidature » pour emploi, stage, bourse, formation, universitaire ; « Contacter l’annonceur » sinon). Ouvre une conversation liée à l’annonce, sans doublon, avec un message clair : rien n’est transmis. Impossible sur une annonce expirée |
| Réponse à une annonce | Message écrit dans la conversation liée ; aucune réponse simulée |
| Favoris, notifications | Mission 3, retestés |
| Signalement et blocage | Voir la messagerie |

### Préparation backend

- `src/services/backendContracts.ts` : interfaces attendues (comptes, profils, annonces, favoris, notifications, messagerie) et `BACKEND_CONNECTED = false`.
- `docs/PREPARATION_BACKEND.md` : chaque fonction de démonstration et ce qu’il faudra côté serveur.

### Tests

- 116 tests unitaires sur 116 réussissent (+10 : messagerie, comptes).
- Navigateur, Android 360 px et ordinateur 1280 px : 66 vérifications sur 66 pour la mission 4. Régressions : mission 1 107/107, mission 2 82/82, mission 3 61/61.
- Compilation TypeScript et build réussis.

### Limites

- Pas d’authentification réelle, pas d’envoi de messages, pas de modération : tout dépend d’un backend qui n’est pas connecté.

## Mission 5 — Administration, modération et organisations

Détails et décisions : `docs/ADMINISTRATION.md`.

**Réalisé (interface uniquement)**
- `#administration` : tableau de bord et statistiques de base, publications en attente /
  approuvées / refusées, signalements (dont ceux faits pendant la session), gestion des
  utilisateurs (pseudonymes, sans coordonnées), vérifications, historique des actions.
- Approbation, refus (motif 10–300 caractères, numéro refusé), classement, suspension,
  vérification : toujours avec confirmation, jamais exécutés.
- `#organisations` et `#organisation/<id>` : annuaire filtrable (type, statut, province,
  recherche sans accents), profils avec nom, description, localisation, domaine, informations
  publiques, publications associées et statut de vérification ; profil inconnu → page 404.
- Préparation du profil de « Mon organisation », distinct du profil personnel, toujours
  « Non vérifié » ; demande de vérification préparée et non transmise.
- Choix compte personnel / organisationnel à l’inscription (démo) et rappel sur « Mon profil ».
- Lien vers l’organisation et son statut depuis la fiche d’annonce.

**Tests** : 132/132 unitaires ; TypeScript et compilation sans erreur ni avertissement ;
E2E mission 5 117/117 (Android 360 px, tablette 768 px, ordinateur 1280 px) ; non-régression
fonctionnelle 80/80 et parcours 64/64 ; audit d’affichage 156 pages × écrans, axe-core 0 violation.

**Limites** : aucun rôle réel, aucune décision appliquée, aucune vérification possible,
rien n’est conservé après rechargement. Tout dépend du futur backend.
