# NEXORA — plan technique de préparation

> Document de travail pour la branche `build/nexora-foundation`. Ce document décrit une cible proposée ; il ne signifie pas que les services ci-dessous sont déjà installés ou actifs.

## 1. État vérifié

- Le dépôt utilise actuellement React 18, TypeScript et Vite.
- L'interface contient des données fictives codées dans `src/App.tsx`.
- Les favoris et les messages de démonstration fonctionnent uniquement dans l'état local de la page.
- Les formulaires de connexion et d'inscription ne créent aucun compte.
- Les formulaires de démonstration précisent qu'aucun compte ni aucune session ne sont créés.
- Les favoris de démonstration disposent d'un retour accessible lors de l'ajout/retrait, d'un état vide explicite et de boutons adaptés au clavier et au tactile ; ils restent uniquement en mémoire de la page et disparaissent au rechargement.
- La compilation TypeScript et la génération du bundle Vite passent dans GitHub Actions sur le commit `0a3966f` (run #44, terminé avec succès le 23 décembre 2026).
- Le workflow actuel vérifie l'installation des dépendances et la compilation ; il ne lance pas encore de tests unitaires, de tests navigateur ni de tests de sécurité.
- Les tests automatisés sont volontairement différés : aucun framework de test n'est installé et aucun fichier de verrouillage n'est présent. Il faut d'abord stabiliser l'installation des dépendances et confirmer l'environnement de construction, plutôt que d'ajouter des outils qui pourraient compliquer ou rendre la compilation non reproductible.
- Aucun fichier de verrouillage (`package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock`) n'est présent : les versions transitives ne sont donc pas encore figées pour des installations reproductibles.
- Aucun fichier `.env.example` n'est présent ; aucun backend n'étant choisi, aucune variable de connexion ne doit être inventée à ce stade.

## 2. Principes à préserver

- NEXORA vise les opportunités en République démocratique du Congo.
- La consultation publique doit rester possible sans compte.
- Un compte sera nécessaire pour publier, contacter, postuler ou gérer ses favoris.
- Les profils doivent rester simples et ne pas imposer un CV.
- La messagerie doit rester interne et ne pas révéler les numéros privés.
- Les annonces doivent pouvoir être signalées, modérées et vérifiées.
- Aucun service payant ne doit être activé sans validation préalable du coût et de l'accord de l'utilisateur.

## 3. Modèle de données proposé

Les noms sont indicatifs et pourront être adaptés au backend retenu.

### Profils et établissements
- `profiles` : identifiant du compte, nom public, ville, province, commune/quartier facultatifs, courte présentation, statut et date de création.
- `institutions` : nom officiel, type, province, ville, adresse descriptive et statut de vérification.
- `institution_memberships` : lien entre un profil et un établissement, avec rôle et statut de validation.

### Opportunités
- `opportunities` : auteur, titre, description, catégorie, organisation, localisation, date limite éventuelle, statut de modération et dates de publication.
- Catégories prévues : emploi, stage, mission, bourse, formation, vente, location, service, partenariat, projet et événement.
- `applications` : opportunité, candidat, message de candidature et statut. Les candidatures ne doivent jamais afficher de rémunération personnelle publique.

### Échanges et suivi
- `conversations` et `conversation_members` : conversations privées et participants autorisés.
- `messages` : conversation, auteur, contenu et date.
- `favorites` : profil et opportunité enregistrée.
- `notifications` : destinataire, type, contenu court, état de lecture et date.
- `reports` : auteur du signalement, contenu ciblé, motif, état de traitement et décision de modération.

### Paiements — phase ultérieure uniquement
- `payment_intents` : référence interne, montant en FC, motif, statut et dates.
- `payment_events` : événements de confirmation provenant du prestataire, avec référence unique et données minimales nécessaires à l'audit.
- Aucun portefeuille interne, séquestre ou conservation de fonds n'est prévu dans cette cible.
- Illico Cash reste le seul moyen envisagé au lancement, sous réserve d'un accord marchand, d'une documentation officielle et de tests réels ou sandbox. Aucun paiement ne doit être déclaré confirmé sur la base d'une simple capture d'écran.

## 4. Rôles et droits proposés

Cette matrice est une proposition de conception, pas une configuration déjà active. Les droits devront être appliqués et testés côté serveur ; masquer un bouton dans l'interface ne constitue jamais une protection.

| Rôle | Consulter les annonces publiques | Gérer ses favoris | Publier / modifier | Postuler / contacter | Modérer |
|---|---|---|---|---|---|
| Visiteur non connecté | Oui | Non | Non | Non | Non |
| Membre connecté | Oui | Oui | Créer ses propres annonces, sous réserve des contrôles de publication | Oui, selon les règles de l'annonce | Non |
| Modérateur | Oui | Oui | Comme un membre, si autorisé | Oui | Traiter les signalements et appliquer les décisions prévues |
| Administrateur | Oui | Oui | Gestion selon ses autorisations | Oui | Gérer les rôles autorisés et superviser la modération |

Principes de mise en œuvre :
- Un membre ne peut ni s'attribuer un rôle de modération ni modifier les rôles d'un autre compte.
- Les rôles privilégiés sont attribués par un processus administratif contrôlé et journalisé.
- Un auteur ne peut modifier ou supprimer que ses propres annonces, sauf intervention de modération autorisée.
- Un participant ne peut lire une conversation que s'il en est membre.
- Les permissions d'administration doivent être séparées des permissions ordinaires de publication.
- Les éventuels comptes d'établissements et leurs représentants devront être définis plus précisément avant d'ajouter un rôle spécifique.

## 5. Sécurité obligatoire avant ouverture

- Activer des règles d'accès côté serveur pour chaque donnée privée.
- Un utilisateur ne peut modifier que son propre profil et ses propres contenus, dans les limites de son rôle.
- Seuls les membres d'une conversation peuvent lire ses messages.
- Les signalements et décisions de modération sont réservés aux rôles autorisés.
- Ne jamais exposer une clé secrète dans le code du navigateur ou dans le dépôt.
- Valider les données côté serveur ; limiter les tentatives sensibles et journaliser les événements nécessaires.
- Prévoir suppression, blocage et signalement des comptes/contenus selon les règles du service.
- Tester les permissions avec plusieurs comptes avant toute mise en ligne publique.

## 6. Ordre de réalisation proposé

1. Valider l'outil de construction et le backend, sans payer ni créer de service payant.
2. Finaliser le modèle de données et les rôles.
3. Mettre en place l'authentification réelle et les profils.
4. Remplacer les annonces fictives par les données serveur et créer le flux de publication avec modération.
5. Construire favoris, candidatures et messagerie privée.
6. Ajouter notifications, signalements et tableau d'administration.
7. Étudier l'intégration Illico Cash après validation des conditions marchandes et des coûts.
8. Effectuer les tests de sécurité, de permissions, de fonctionnement mobile et de sauvegarde avant lancement.

## 7. Conditions de validation

- Les données fictives sont clairement identifiées et ne sont pas présentées comme des offres réelles.
- Aucun formulaire de démonstration ne prétend créer une session ou un compte.
- Les accès privés sont refusés aux utilisateurs non autorisés.
- La compilation et les tests automatisés passent sur le dernier commit.
- La version de test est validée avant toute fusion dans `main`.
- Aucun déploiement public, abonnement payant ou intégration de paiement n'est activé sans accord explicite.

## 8. Tests fonctionnels manuels à effectuer sur la maquette

À exécuter dans un navigateur sur ordinateur et téléphone avant de connecter un backend. Ces vérifications ne remplacent pas les tests automatisés.

| Zone | Vérification attendue | Limite actuelle |
|---|---|---|
| Navigation | Chaque entrée ouvre la bonne page ; le menu mobile s'ouvre et se ferme. | Navigation locale uniquement. |
| Recherche | Les mots-clés filtrent les exemples affichés. | Recherche sur données fictives uniquement. |
| Favoris | Ajouter puis retirer une annonce met à jour la page Favoris. | État temporaire, non sauvegardé sur serveur. |
| Connexion / inscription | Les champs requis sont contrôlés ; Escape et le bouton Fermer ferment la fenêtre. | Aucun compte n'est créé et aucune session n'est ouverte. |
| Publication | La fenêtre explique les prérequis avant publication. | Aucune annonce réelle n'est publiée. |
| Messagerie | Changer de conversation et ajouter un message de démonstration fonctionne. | Messages locaux, non transmis et non persistants. |
| Universités | La recherche filtre les établissements d'exemple. | Aucun établissement affiché n'est certifié par cette maquette. |
| Accessibilité | Parcours clavier, focus visible, libellés et réduction des animations. | À compléter par un audit avec lecteur d'écran et tests automatisés. |
| Responsive | Vérifier les largeurs téléphone, tablette et ordinateur, sans débordement horizontal ; la barre supérieure mobile a reçu une correction contre le débordement du fil d’Ariane. | À valider manuellement sur appareils réels. |

**Critère de sortie :** consigner les anomalies observées et les corriger avant d'ajouter les services réels. Ne jamais tester avec de vraies données personnelles dans cette maquette.
