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
- Le workflow actuel exécute `npm install`, `npm test` puis `npm run build` sur les pushes de `build/nexora-foundation` et les pull requests vers `main`. Les tests navigateur et les tests de sécurité du futur backend ne sont pas encore configurés.
- Une première suite de tests automatisés sans dépendance externe est déjà présente avec le module natif `node:test`. Elle couvre les filtres des annonces, les profils étudiants, les établissements et les interactions locales de favoris/messages de démonstration. L'absence de fichier de verrouillage reste un point à traiter séparément pour rendre les installations plus reproductibles.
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

### 3.1 Dictionnaire des tables — proposition détaillée

Les types ci-dessous sont des types logiques compatibles avec une future base PostgreSQL. Ils ne constituent pas encore un script SQL et ne créent aucune table. Les identifiants seront des UUID ; les dates seront stockées en UTC. Les champs facultatifs doivent accepter `NULL` plutôt que des chaînes artificielles.

#### A. Comptes, profils et établissements

**`profiles` — profil public**
- `id` UUID, clé primaire et référence au compte d'authentification.
- `display_name` texte obligatoire, longueur limitée.
- `city` texte obligatoire ; `province` texte obligatoire.
- `commune` et `neighborhood` texte facultatif.
- `institution_id` UUID facultatif, si l'utilisateur souhaite afficher son établissement principal.
- `study_domain` texte facultatif ; `bio` texte facultatif et court.
- `avatar_path` texte facultatif, chemin de stockage privé/public contrôlé, jamais une clé secrète.
- `account_status` : `active`, `suspended` ou `closed`.
- `created_at`, `updated_at` dates obligatoires.
- Relation : un profil correspond à un seul compte ; un compte possède au plus un profil.
- Règles : seul le propriétaire modifie son profil ; les champs privés d'authentification ne sont pas copiés ici.

**`institutions` — universités et établissements**
- `id` UUID, clé primaire.
- `name` texte obligatoire ; `institution_type` (université, institut, école ou autre).
- `province` et `city` obligatoires ; `address_description` facultatif.
- `website_url` facultatif ; `verification_status` : `unverified`, `pending`, `verified` ou `rejected`.
- `created_at`, `updated_at`.
- Relation : un établissement peut être lié à plusieurs profils et à plusieurs représentants.
- Règles : les utilisateurs ne peuvent pas se déclarer eux-mêmes établissement vérifié.

**`institution_memberships` — rattachement à un établissement**
- `id` UUID, clé primaire ; `profile_id` UUID ; `institution_id` UUID.
- `membership_label` facultatif (étudiant, ancien étudiant, personnel, représentant).
- `verification_status` : `pending`, `verified`, `rejected`.
- `proof_reference` facultatif, référence contrôlée à un document si une vérification est réellement nécessaire.
- `reviewed_by` UUID facultatif ; `reviewed_at` facultatif ; `created_at`.
- Relations : plusieurs rattachements possibles par profil et établissement.
- Contrainte : empêcher les doublons actifs pour le même profil et le même établissement.
- Règles : les justificatifs éventuels ne sont jamais publics ; accès limité au personnel autorisé.

#### B. Annonces et candidatures

**`opportunities` — annonces**
- `id` UUID, clé primaire ; `author_id` UUID vers le profil auteur.
- `title` texte obligatoire ; `description` texte obligatoire.
- `category` : emploi, stage, mission, bourse, formation, vente, location, service, partenariat, projet ou événement.
- `organization_name` texte facultatif ; `city` et `province` obligatoires.
- `commune` facultatif ; `is_remote` booléen par défaut faux.
- `application_deadline` date facultative ; `contact_mode` contrôlé, sans publier de numéro privé.
- `publication_status` : `draft`, `pending_review`, `published`, `rejected`, `archived`.
- `moderation_note` privée et facultative ; `published_at`, `created_at`, `updated_at`.
- Relations : un auteur possède plusieurs annonces ; une annonce peut recevoir plusieurs candidatures, favoris et signalements.
- Règles : seules les annonces approuvées sont publiques ; un auteur ne modifie que ses propres annonces, sauf modération autorisée.

**`applications` — candidatures**
- `id` UUID, clé primaire ; `opportunity_id` UUID ; `applicant_id` UUID vers le profil candidat.
- `message` texte facultatif, longueur maximale définie.
- `status` : `submitted`, `reviewing`, `accepted`, `declined`, `withdrawn`.
- `created_at`, `updated_at`.
- Contrainte : une seule candidature active par candidat et annonce ; le retrait ne doit pas effacer l'historique.
- Règles : le candidat voit sa candidature ; l'auteur de l'annonce voit les candidatures reçues ; les autres utilisateurs n'y ont pas accès.

#### C. Conversations et suivi

**`conversations`**
- `id` UUID, clé primaire ; `created_at`, `updated_at`.
- `conversation_type` : `direct` ou `application`.
- `opportunity_id` UUID facultatif pour rattacher une conversation à une annonce.
- Relations : une conversation possède plusieurs membres et messages.

**`conversation_members`**
- `conversation_id` UUID ; `profile_id` UUID ; `joined_at` ; `last_read_at` facultatif.
- Clé primaire composée : (`conversation_id`, `profile_id`).
- Règles : seul un membre peut lire les messages ; les ajouts de membres sont contrôlés côté serveur.

**`messages`**
- `id` UUID, clé primaire ; `conversation_id` UUID ; `sender_id` UUID.
- `body` texte obligatoire, longueur maximale définie ; `created_at`.
- `edited_at` facultatif ; `deleted_at` facultatif pour une suppression logique encadrée.
- Règles : expéditeur membre de la conversation ; lecture réservée aux membres ; pas de numéro de téléphone exposé automatiquement.

**`favorites`**
- `profile_id` UUID ; `opportunity_id` UUID ; `created_at`.
- Clé primaire composée : (`profile_id`, `opportunity_id`).
- Règles : seul le propriétaire ajoute ou retire ses favoris.

**`notifications`**
- `id` UUID, clé primaire ; `recipient_id` UUID ; `type` texte contrôlé.
- `title` et `body` courts ; `target_type` et `target_id` facultatifs.
- `read_at` facultatif ; `created_at`.
- Règles : chaque membre ne lit que ses notifications ; ne pas inclure de données privées inutiles dans le texte.

**`reports` — signalements**
- `id` UUID, clé primaire ; `reporter_id` UUID.
- `target_type` : annonce, profil ou message ; `target_id` UUID.
- `reason` parmi une liste contrôlée ; `details` facultatif.
- `status` : `open`, `in_review`, `action_taken`, `dismissed`.
- `reviewer_id` et `reviewed_at` facultatifs ; `created_at`.
- Règles : le signalement est privé ; seul le personnel autorisé consulte les dossiers complets et inscrit une décision.

#### D. Paiements — à ne pas développer à ce stade

**`payment_intents`** : `id`, `payer_id`, `provider`, `amount_fc` entier positif, `purpose`, `status`, `provider_reference` unique si fournie, `created_at`, `confirmed_at` facultatif.

**`payment_events`** : `id`, `payment_intent_id`, `provider_event_id` unique, `event_type`, `received_at`, `verification_result`. Ne conserver que les données nécessaires à l'audit, jamais des secrets de paiement.

#### E. Contraintes et index à prévoir

- Index sur `opportunities(publication_status, category, province, city, published_at)` pour la découverte et les filtres.
- Index sur `applications(opportunity_id, status)` et `applications(applicant_id, created_at)`.
- Index sur `messages(conversation_id, created_at)`, `notifications(recipient_id, read_at, created_at)` et `reports(status, created_at)`.
- Clés étrangères avec règles de suppression explicites : préférer l'archivage ou l'anonymisation aux suppressions en cascade qui effaceraient des échanges ou des preuves de modération.
- Contraintes de longueur, listes de valeurs contrôlées, dates cohérentes et montants positifs appliquées côté base, en plus de la validation serveur.
- Ajouter pagination et limites de taille pour les listes et messages ; ne jamais charger tout l'historique d'un coup.
- La recherche géographique doit toujours pouvoir filtrer par province puis ville ; commune/quartier restent facultatifs afin de ne pas exclure les utilisateurs hors des grandes villes.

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

### 4.1 Matrice d'accès par table — exigences à implémenter

Cette matrice servira de base aux politiques de sécurité au niveau des lignes (RLS) si le backend retenu les prend en charge. Elle ne constitue pas une politique active.

| Table | Lecture | Création | Modification / suppression |
|---|---|---|---|
| `profiles` | Champs publics du profil visibles ; champs privés séparés | Création liée au compte authentifié | Propriétaire uniquement ; statut réservé au serveur/admin |
| `institutions` | Établissements publics | Personnel autorisé | Personnel autorisé ; vérification non modifiable par un membre |
| `institution_memberships` | Propriétaire voit son rattachement ; personnel autorisé voit les dossiers à vérifier | Propriétaire, en attente | Propriétaire peut demander correction/retrait ; validation réservée au personnel |
| `opportunities` | Tout le monde lit uniquement les annonces publiées | Membre authentifié, statut initial imposé à `pending_review` | Auteur pour ses annonces non verrouillées ; modérateur pour décision |
| `applications` | Candidat et auteur de l'annonce concernée | Candidat authentifié, pour une annonce ouverte | Candidat peut retirer ; auteur/modérateur ne peut changer que les états autorisés |
| `conversations` | Membres uniquement | Création par serveur après vérification des participants | Membres selon règles ; ajout/retrait de membres contrôlé |
| `conversation_members` | Membres de la conversation | Serveur uniquement | Changements de membres par serveur ; membre peut gérer son propre état de lecture |
| `messages` | Membres de la conversation | Membre participant uniquement | Auteur selon délai/règles ; modération via procédure encadrée |
| `favorites` | Propriétaire uniquement | Propriétaire uniquement | Propriétaire uniquement |
| `notifications` | Destinataire uniquement | Serveur uniquement | Destinataire peut marquer comme lu ; contenu créé par serveur |
| `reports` | Auteur du signalement voit un statut limité ; équipe autorisée voit le dossier complet | Membre authentifié | Décision réservée au personnel ; auteur ne peut modifier le dossier après envoi |
| `payment_intents` | Payeur voit ses propres paiements ; personnel autorisé voit les éléments nécessaires | Serveur après demande validée | Mise à jour de statut par serveur vérifiant le prestataire |
| `payment_events` | Personnel autorisé uniquement | Serveur uniquement | Immuable après insertion, corrections par événement compensatoire |

Contrôles transversaux :
- Refuser par défaut toute opération qui ne correspond pas à une règle explicitement autorisée.
- Les rôles de modération et d'administration ne doivent jamais être acceptés depuis un champ libre modifiable par le client.
- Pour chaque requête, vérifier l'identité, la propriété de la ligne et, si nécessaire, l'appartenance à la conversation ou le lien avec l'annonce.
- Les vues publiques doivent exposer uniquement les colonnes nécessaires ; aucun justificatif, message privé, candidature ou note de modération ne doit être inclus.
- Les opérations privilégiées doivent passer par une fonction serveur contrôlée et journalisée, jamais par une clé secrète embarquée dans le navigateur.
- Prévoir des tests négatifs : compte A tente de lire/modifier les données privées de B ; visiteur tente de publier ; membre tente de s'attribuer un rôle ; non-membre tente d'ouvrir une conversation ; tous doivent être refusés.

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

## 9. Comparaison des backends compatibles avec Lovable

Vérification documentaire effectuée le 23 décembre 2026. Cette comparaison sert à préparer une décision ; aucun service n'a été créé, connecté ou activé.

### Option A — Projet Supabase personnel (offre Free)

**Ce que cela apporte :**
- PostgreSQL pour les données relationnelles NEXORA.
- Authentification, stockage de fichiers, API et fonctions serveur.
- Intégration documentée avec Lovable.
- Accès direct au tableau de bord Supabase, aux paramètres, aux journaux et au SQL.
- Le projet reste dans le compte Supabase de son propriétaire.

**Limites Free publiées :**
- 500 MB de base de données par projet.
- 1 GB de stockage de fichiers.
- 5 GB de transfert sortant et 5 GB de transfert mis en cache.
- Jusqu'à 50 000 utilisateurs actifs mensuels indiqués dans le quota.
- Deux projets actifs au maximum.
- Les projets gratuits peuvent être mis en pause après une semaine d'inactivité.
- Les sauvegardes automatiques ne sont pas incluses dans l'offre Free.

**Conséquence pour NEXORA :** bon candidat pour un prototype réel et un MVP à faible trafic, mais il faudra surveiller les quotas, les pauses et prévoir une stratégie de sauvegarde avant d'accueillir des données importantes.

### Option B — Backend intégré Lovable Cloud (offre Free)

**Ce que cela apporte :**
- Backend intégré à l'éditeur Lovable : base de données, authentification, stockage et fonctions.
- Infrastructure fondée sur les technologies Supabase, gérée par Lovable.
- Mise en route simplifiée depuis l'éditeur.

**Limites et points de vigilance :**
- Le forfait Free affiche actuellement 20 crédits Cloud mensuels, en plus des crédits de construction.
- Si les crédits Cloud et les autres crédits disponibles sont épuisés, les services backend peuvent être mis en pause ; les pages publiées peuvent rester visibles alors que les fonctions dépendantes du backend ne répondent plus.
- Le backend est géré par Lovable et n'apparaît pas dans le tableau de bord Supabase personnel.
- L'accès direct au SQL, à l'URL de base de données et aux clés Supabase n'est pas fourni comme pour un projet Supabase personnel.
- Les documents officiels signalent qu'il n'existe pas de bascule automatique entre Lovable Cloud et un projet Supabase personnel ; une migration manuelle est nécessaire.

**Conséquence pour NEXORA :** plus simple au départ, mais moins adapté si la priorité est de garder le contrôle direct du backend et de maîtriser indépendamment ses accès et ses paramètres.

### Option C — Firebase ou autre backend externe

Lovable peut intégrer des services tiers et des API externes, mais sa documentation présente le backend intégré et Supabase comme les voies de backend natives. Un backend externe demanderait une intégration et une vérification supplémentaires du code, de l'authentification, des règles d'accès et des coûts. Il n'est donc pas retenu comme première option pour cette étape.

### Orientation recommandée, sous réserve de validation

**Candidat privilégié : un projet Supabase personnel sur l'offre Free, séparé de tout projet appartenant à un autre produit.**

Motifs :
1. Le schéma relationnel NEXORA (annonces, candidatures, établissements, conversations et membres) se prête bien à PostgreSQL.
2. Les règles d'accès fines nécessaires aux candidatures, aux messages et à la modération peuvent être vérifiées directement.
3. Le propriétaire conserve l'accès au tableau de bord Supabase et aux paramètres du projet.
4. Lovable documente une intégration directe avec un projet Supabase personnel.
5. Le coût initial peut rester nul tant que les quotas gratuits suffisent et qu'aucune option payante n'est activée.

Cette orientation n'est pas une autorisation de créer ou connecter le projet. Avant toute action, il faut vérifier dans Lovable si le projet NEXORA utilise déjà Lovable Cloud, un Supabase personnel ou aucun backend. Ne pas activer « Enable Cloud » et ne pas sélectionner un backend tant que cet état n'a pas été vérifié et validé : les choix de backend ne sont pas toujours interchangeables sans migration.

### Conditions avant toute connexion

- Confirmer le backend actuellement affiché dans les paramètres Cloud de Lovable.
- Vérifier que le compte Supabase et le projet ciblé appartiennent bien à NEXORA et sont distincts des projets Nakama.
- Confirmer que le projet reste sur Free et qu'aucune carte, mise à niveau, recharge automatique ou dépense n'est activée.
- Créer d'abord un environnement de test ; ne pas importer de vraies données personnelles.
- Préparer et relire les migrations et politiques d'accès avant de laisser Lovable exécuter des changements.
- Activer et tester les règles RLS sur toutes les tables exposées ; une interface qui masque un bouton ne remplace pas la sécurité côté base.
- Ne jamais mettre une clé `service_role` ou une clé secrète dans le code du navigateur.
- Vérifier les limites de stockage, de transfert, d'inactivité et de sauvegarde avant toute ouverture à des utilisateurs.

### Sources officielles consultées

- Lovable — intégration Supabase : https://lovable.dev/en/supabase-integration
- Lovable — tarifs et crédits : https://lovable.dev/pricing
- Lovable — documentation des forfaits : https://docs.lovable.dev/introduction/subscription-plans
- Lovable — crédits et arrêt des services Cloud : https://docs.lovable.dev/introduction/out-of-credits
- Supabase — tarifs et quotas Free : https://supabase.com/pricing
- Supabase — identification du backend Lovable Cloud ou Supabase personnel : https://supabase.com/kb/troubleshooting/identify-lovable-cloud-or-supabase-backend
- Supabase — accès limité d'un backend Lovable Cloud : https://supabase.com/kb/troubleshooting/cant-access-supabase-project-lovable-cloud

## 10. Audit de préparation de l'interface avant backend

Inspection du code actuel de `src/App.tsx`, `src/styles.css`, `package.json` et `README.md`. Cet audit décrit le comportement réellement présent dans la branche ; il ne remplace pas un test manuel dans le navigateur.

### Fonctionnalités interactives déjà présentes dans la maquette

- Recherche textuelle locale sur les exemples d'annonces.
- Filtres de démonstration « Tout », « Emploi » et « Université ».
- Ajout/retrait de favoris en mémoire de page, avec annonce accessible et état vide.
- Navigation entre les sections de la maquette.
- Fenêtres de publication et de connexion/inscription qui expliquent explicitement qu'aucune opération réelle n'est effectuée.
- Messagerie fictive : sélection de conversations et ajout de messages conservés uniquement dans l'état React.
- Recherche parmi les établissements fictifs.
- Gestion clavier de certaines fenêtres et du menu mobile ; styles de focus visibles et préférence de réduction des animations.

### Contrôles visuels qui ne sont pas encore de vraies fonctionnalités

- Le sélecteur « Partout en RDC » dans le panneau de recherche est actuellement un élément visuel non interactif : aucun choix de province ou de ville ne peut encore être effectué depuis ce contrôle.
- Le badge de localisation « Toute la RDC » dans la barre supérieure est informatif, pas un filtre.
- L'icône de la barre supérieure ouvre le Centre d'aide ; elle ne représente pas encore un centre de notifications.
- Les pages de messages, profils, universités et annonces reposent encore sur des données codées en dur.
- Les messages, favoris et autres états locaux ne sont pas synchronisés entre appareils et sont perdus au rechargement.
- La connexion, l'inscription, la publication et les candidatures ne réalisent aucune opération serveur.

### Dépendances et reproductibilité

- Le projet utilise React 18, TypeScript et Vite ; les scripts disponibles sont `dev`, `build` et `preview`.
- Le script `build` exécute TypeScript puis le build Vite.
- Aucun framework de test externe ni test navigateur n'est configuré. En revanche, des tests unitaires natifs `node:test` existent déjà et sont exécutés par le workflow GitHub Actions.
- Aucun fichier de verrouillage des dépendances n'est présent ; avant d'ajouter un SDK backend, stabiliser les versions et valider une installation reproductible.
- Aucun SDK Supabase ou Firebase n'est présent dans les dépendances actuelles.

### Ordre conseillé pour la suite

1. Confirmer dans Lovable le backend actuellement configuré, sans cliquer sur « Enable Cloud » ni lancer une migration.
2. Finaliser les interactions de recherche géographique et clarifier les icônes/actions qui sont encore des raccourcis visuels.
3. Ajouter un fichier de verrouillage via l'environnement de développement, puis vérifier une installation propre et reproductible.
4. Étendre les tests natifs existants et ajouter des tests navigateur lorsque l'environnement de test sera disponible.
5. Seulement après validation explicite du backend et de son coût : préparer les migrations, politiques d'accès, authentification et tests de sécurité.
6. Connecter progressivement les écrans aux données réelles, en gardant des états de chargement, d'erreur et d'accès refusé.

**Décision bloquante actuelle :** le backend de Lovable n'est pas visible dans le dépôt GitHub. Une capture des paramètres Cloud de Lovable est nécessaire pour déterminer l'état réel ; ne pas supposer qu'aucun backend n'existe simplement parce qu'aucun SDK n'apparaît dans `package.json`.

## 11. Spécification du filtre géographique NEXORA

Cette étape prépare la recherche géographique de l'interface sans connecter de backend et sans introduire de dépendance payante.

### Comportement attendu
- Le choix par défaut reste « Toute la RDC » : aucune annonce n'est exclue par la localisation.
- Le visiteur peut réduire les résultats à une province, puis à une ville lorsque cette option est disponible.
- La liste des villes dépend de la province sélectionnée ; changer de province réinitialise la ville afin d'éviter une combinaison incohérente.
- Un bouton « Réinitialiser » revient à « Toute la RDC ».
- Les filtres géographiques se combinent avec le mot-clé et la catégorie déjà sélectionnés ; ils ne doivent pas effacer la recherche textuelle.
- Un résultat dont la localisation est inconnue ne doit pas être attribué arbitrairement à une province ou une ville.
- Sur téléphone, les contrôles doivent rester utilisables sans débordement horizontal et être associés à des libellés accessibles.

### Données géographiques
- Utiliser les 26 provinces de la RDC comme référentiel de premier niveau, avec Kinshasa traité comme ville-province.
- Les villes et territoires seront ajoutés progressivement à partir d'un référentiel cohérent ; ne pas inventer de localités ni déduire une ville à partir d'un texte libre ambigu.
- Conserver séparément les champs structurés `province`, `city` et, plus tard si nécessaire, `commune` ou `territory`. Le texte d'adresse destiné à l'affichage ne doit pas servir de seule source fiable pour filtrer.
- Pour les données de démonstration existantes, les localisations ne peuvent être utilisées que lorsqu'elles sont explicites dans les exemples ; elles restent marquées comme fictives.

### Critères de validation
1. « Toute la RDC » affiche toutes les annonces de démonstration.
2. Une province ne montre que les annonces explicitement rattachées à cette province.
3. La ville filtre à l'intérieur de la province sélectionnée.
4. Modifier la province efface une ville précédemment sélectionnée.
5. Les filtres géographiques, textuels et de catégorie fonctionnent ensemble.
6. Réinitialiser la localisation n'efface pas le mot-clé ni la catégorie.
7. Une recherche sans résultat affiche un état vide clair.
8. Aucun choix local n'est présenté comme une recherche serveur tant que le backend n'est pas connecté.

### État d'implémentation
Le filtre local est maintenant présent dans la maquette : sélection d'une province, sélection d'une ville lorsqu'une ville de démonstration est disponible, remise à zéro de la ville lors d'un changement de province et combinaison avec la recherche textuelle et la catégorie. Les annonces de démonstration ont des champs structurés `province` et `city` ; la campagne nationale dont la province n'est pas explicitement déterminée reste sans rattachement géographique artificiel.

**Limites actuelles :** les villes proposées sont uniquement celles explicitement présentes dans les exemples fictifs (Kinshasa, Matadi, Goma et Kolwezi). Les autres provinces restent sélectionnables mais ne disposent pas encore de villes de démonstration. Le filtre fonctionne uniquement dans l'état local du navigateur ; il ne consulte aucune base de données et ne représente pas encore une recherche sur des annonces réelles. Ajouter des tests automatisés et enrichir le référentiel géographique avant la connexion backend.

## 12. Filtrage géographique de l'espace universités

L'espace universités utilise désormais des champs structurés de démonstration : chaque établissement exemple possède une ville et une province distinctes. L'interface permet de filtrer les établissements par province, puis par ville, tout en conservant la recherche textuelle par nom ou domaine d'études.

- Changer de province réinitialise la ville sélectionnée.
- La liste des villes est construite uniquement à partir des établissements fictifs présents dans les données de démonstration.
- Le bouton de réinitialisation efface le mot-clé, la province et la ville.
- Les résultats sans correspondance affichent l'état vide déjà prévu.
- Les localisations affichées sont des données fictives de test, pas une liste officielle d'établissements ni un annuaire exhaustif.
- Le filtrage est exécuté dans le navigateur ; aucun service externe, backend ou paiement n'est utilisé.

Avant le branchement backend, ajouter des tests automatisés pour les combinaisons province/ville/recherche, puis remplacer progressivement les données fictives par un référentiel vérifié.


## 13. Classement des établissements par localisation

L'espace Universités regroupe désormais les établissements fictifs par couple province-ville après application des filtres. Chaque groupe affiche son intitulé géographique et le nombre d'établissements présents. Le classement est alphabétique sur l'intitulé province-ville ; les filtres de recherche, province et ville restent appliqués avant le regroupement.

- Un établissement n'est affiché que dans son groupe géographique déclaré dans les données de démonstration.
- Les groupes vides ne sont pas rendus.
- Les compteurs reflètent uniquement les établissements fictifs actuellement présents.
- Ce classement ne constitue pas un annuaire officiel et n'invente ni campus ni affiliation.
- Le regroupement est local au navigateur et ne nécessite aucun backend.


## 14. Profils étudiants : établissement et localisation structurés

Les profils étudiants de démonstration distinguent désormais la ville, la province, l'établissement de rattachement et le domaine d'études. Ces champs sont affichés séparément pour préparer un futur profil structuré et faciliter les recherches par établissement ou localisation.

- Les établissements associés correspondent uniquement aux établissements fictifs déjà présents dans la maquette.
- Les profils et leurs objectifs sont entièrement fictifs.
- Aucun numéro de téléphone, adresse personnelle, date de naissance ou CV n'est ajouté.
- Il s'agit d'un aperçu de présentation : aucun compte réel ni profil serveur n'est créé.
- Avant de rendre ces champs modifiables, définir les règles de confidentialité et de vérification de l'affiliation ; ne pas présenter une affiliation déclarée comme certifiée.


## 15. Recherche des profils étudiants de démonstration

La section Communauté étudiante permet maintenant de filtrer les profils fictifs sans backend.

- La recherche textuelle porte sur le nom affiché, l'établissement, le domaine d'études, la ville, la province et l'objectif déclaré dans la fiche de démonstration.
- Les filtres indépendants permettent de sélectionner une province, une ville et un établissement.
- La liste des villes est dérivée des profils fictifs présents ; changer de province réinitialise la ville choisie.
- Le compteur reflète le nombre de profils correspondant aux filtres et un état vide est affiché si aucun profil ne correspond.
- Le bouton de réinitialisation efface les quatre critères de recherche.
- Les contrôles disposent de libellés accessibles et d'une mise en page adaptée aux petits écrans.

**Limites et confidentialité :** les trois profils restent entièrement fictifs et codés dans le navigateur. La recherche n'interroge aucun serveur et ne constitue pas un annuaire d'étudiants réels. Aucun numéro, adresse personnelle, date de naissance ou CV n'est demandé. Avant toute ouverture d'un annuaire réel, prévoir le consentement, les paramètres de visibilité et des règles empêchant l'indexation publique des informations non destinées à tous.


## 16. Tests automatisés du répertoire étudiant

Un premier socle de tests sans dépendance externe est ajouté avec le module natif `node:test`.

- La fonction de filtrage partagée entre l'interface React et les tests se trouve dans `src/studentDirectory.js`, avec ses types TypeScript dans `src/studentDirectory.d.ts`.
- Les tests dans `tests/studentDirectory.test.js` couvrent l'absence de filtres, la recherche insensible à la casse, la recherche dans les différents champs, le cumul province/ville/établissement, les résultats vides et la conservation des objets d'origine.
- La commande `npm test` lance ces tests sans installer de bibliothèque de test supplémentaire.
- Le workflow GitHub Actions exécute maintenant `npm test` avant `npm run build`.

**Portée actuelle :** ces tests vérifient uniquement la logique de filtrage des profils fictifs. Ils ne remplacent pas encore les tests de composants, les tests navigateur, les tests d'authentification ou les contrôles de sécurité du futur backend.


## 17. Tests du répertoire universitaire

Le filtrage du répertoire universitaire est isolé dans `src/universityDirectory.js` et utilisé par l'interface. Les tests natifs Node couvrent la recherche dans le nom, la ville, la province et le domaine, les filtres géographiques combinés, les critères contradictoires et la conservation des objets d'origine. Les données restent fictives ; cette couverture vérifie la logique de filtrage, pas l'exactitude d'informations sur des établissements réels.


## 18. Tests des interactions locales

Les opérations locales de favoris et de messagerie de démonstration sont isolées dans `src/localInteractions.js`, avec leurs déclarations TypeScript dans `src/localInteractions.d.ts`.

- Le basculement d'un favori ajoute ou retire son identifiant sans modifier la liste précédente.
- La préparation d'un message supprime les espaces superflus et rejette les valeurs non textuelles ou vides.
- L'ajout d'un message ne modifie que la conversation sélectionnée et conserve les autres conversations.
- Huit tests natifs Node couvrent ces comportements, y compris l'absence de mutation des données d'origine.
- L'interface utilise désormais ces fonctions partagées pour les favoris et l'ajout des messages de démonstration.

**Limites :** les favoris et messages restent stockés dans l'état React du navigateur. Ils ne sont ni synchronisés ni conservés après rechargement ; aucune messagerie réelle ou authentification n'est activée.


## 19. Profil étudiant volontairement simple

Le profil NEXORA n'est pas un générateur de CV. Il doit rester court et accessible, y compris pour un étudiant sans expérience professionnelle.

Champs prévus :
- nom affiché ;
- ville et province ;
- université ou établissement (facultatif au départ) ;
- domaine ou filière d'études ;
- objectif ou type d'opportunité recherchée (stage, emploi, bourse, formation, etc.).

Aucun CV, historique professionnel, lettre de motivation ou document à téléverser n'est obligatoire pour créer un profil. Les informations complémentaires éventuelles devront rester facultatives et ne pas bloquer l'accès aux fonctionnalités générales.

## 20. Inscription volontairement courte

Le formulaire de démonstration d'inscription demande uniquement une adresse e-mail et un mot de passe d'au moins huit caractères. La ville n'est plus obligatoire à cette étape.

Après la création d'un compte réel, le membre pourra compléter son profil progressivement : nom affiché, ville et province, établissement facultatif, filière et objectif recherché. Aucun CV, expérience professionnelle, lettre de motivation ou document à téléverser ne doit être exigé pour commencer.

**État actuel :** seul le texte et les champs de la maquette ont été simplifiés. Le formulaire reste une démonstration locale : il ne crée aucun compte, n'envoie aucune requête serveur et ne stocke aucune donnée. L'authentification ne sera branchée qu'après validation explicite du backend et des règles de sécurité.

## 21. Découverte publique avant inscription

La page d'accueil doit permettre à un visiteur de parcourir les annonces et les informations universitaires sans créer de compte. L'inscription ne doit pas être imposée pour consulter les contenus publics.

Un compte sera demandé uniquement lorsqu'une action personnelle ou protégée sera réellement activée (par exemple publier une annonce ou utiliser la messagerie). Les favoris pourront rester une fonction locale de démonstration tant que l'authentification n'est pas connectée.

**État actuel :** l'accueil affiche explicitement que la consultation est libre et explique qu'un compte sera requis pour les services personnels. Les contenus restent des exemples fictifs et les interactions ne sont pas des services réels.


## 22. Mise à jour de cohérence documentaire — 23 décembre 2026

Les sections historiques du présent document ont été réalignées sur l'état vérifié de la branche `build/nexora-foundation` :

- Le workflow `.github/workflows/verify.yml` lance maintenant `npm test` puis `npm run build` après `npm install`.
- Les tests utilisent le module natif `node:test` ; aucun framework externe n'est requis pour la suite actuelle.
- Le dernier résultat vérifié pour le commit `ffd204a69651e220a455da99438b5415e214b6ef` est le workflow `Verify NEXORA` n° 99, terminé avec succès (run GitHub Actions `51438669721`).
- Le fichier de verrouillage des dépendances est toujours absent. Le workflow utilise donc `npm install` et les versions transitives ne sont pas encore figées.
- Cette validation ne signifie pas que l'authentification, les favoris serveur, les candidatures, la messagerie réelle ou les règles de sécurité backend sont opérationnels : ces éléments restent à construire après validation du backend.



## 23. Fiches détaillées des opportunités

Les cartes d'annonces ouvrent une fiche dédiée via l'action « Voir les détails ». Chaque fiche présente, selon les données disponibles :

- le titre, le type d'opportunité, l'organisation et la localisation ;
- une présentation de l'opportunité et les missions ou éléments proposés ;
- le profil recherché ou les critères d'admissibilité ;
- les conditions et informations utiles ;
- la durée ou période, les avantages éventuels et la date limite ;
- les modalités de candidature annoncées par le publieur.

La navigation utilise un fragment d'URL de la forme `#opportunite/{id}`. Une fiche valide peut ainsi être rechargée ou partagée ; les identifiants inconnus ou les fragments mal formés ne sélectionnent aucune annonce. Le bouton de retour ferme la fiche et ramène à la liste.

**Sécurité et limites actuelles :** les annonces présentes dans cette maquette sont fictives et signalées comme telles. Les modalités affichées sont des exemples de contenu, pas des instructions de candidature réelles. Aucun bouton ne transmet de candidature, ne contacte une organisation et ne collecte de document. Les fiches sont rendues à partir de données locales codées dans l'application ; elles ne proviennent pas encore d'un service de publication ou d'une base de données.

**Tests :** `tests/opportunityNavigation.test.js` vérifie la lecture des fragments valides, le rejet des identifiants inconnus et des fragments mal formés, ainsi que la construction et la validation des identifiants. Le workflow CI exécute ces tests avec le reste de la suite.

## 24. Préparation et validation locale d'une annonce

Le panneau « Publier une annonce » contient un formulaire de démonstration pour vérifier les champs indispensables avant d'envisager une publication réelle :

- titre (5 à 90 caractères) ;
- nom de l'organisation (2 à 80 caractères) ;
- type d'opportunité ;
- ville et province ;
- description (30 à 1 200 caractères).

Les champs sont obligatoires dans cette maquette et utilisent la validation native du navigateur. Le formulaire ne demande ni numéro privé, ni pièce d'identité, ni document personnel. Après validation, un message confirme uniquement que le brouillon est complet dans l'interface.

**Limites explicites :** aucune donnée n'est envoyée à un serveur, enregistrée, partagée ou publiée. Il n'existe pas encore de compte connecté, de vérification d'organisateur, de modération serveur ou de base de données. Une publication réelle devra être construite après validation du backend, des permissions, de la modération et de la protection contre les abus.
