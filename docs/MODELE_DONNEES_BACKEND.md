# NEXORA — modèle de données backend à valider

Date : 26 décembre 2026  
Branche de travail : `build/nexora-foundation`  
Statut : **spécification de conception uniquement**. Aucun projet de base de données n'est connecté et aucun SQL de ce document n'a été exécuté.

## Objectif

Définir les entités qui manquent au brouillon SQL initial, sans créer de backend, de compte externe, de secret ni de service payant. Le modèle doit couvrir les parcours NEXORA en RDC : annonces, candidatures, organisations, messagerie interne, favoris, notifications et modération.

## Principes non négociables

- L'identifiant d'utilisateur provient exclusivement de la session authentifiée validée par le serveur. Le navigateur ne choisit jamais son propre `user_id`.
- Toute table exposée via une API doit avoir des privilèges minimaux et une politique RLS testée.
- Les rôles de modération et les badges de vérification sont attribués côté serveur, jamais modifiables depuis le profil.
- Les numéros privés, adresses personnelles et justificatifs ne sont pas exposés dans les profils publics.
- Les coordonnées de contact restent dans la messagerie NEXORA ; aucune candidature ne doit révéler un numéro par défaut.
- Une annonce appartient à un compte auteur et peut, facultativement, être liée à une organisation.
- Les suppressions et changements sensibles doivent préserver les traces d'audit nécessaires, sans conserver inutilement les données personnelles.
- Les paiements sont hors de ce périmètre initial.

## Entités cibles

### 1. Identité et profils

| Table | Champs principaux | Règles |
| --- | --- | --- |
| `profiles` | `user_id`, `display_name`, `province`, `city`, `institution_id` nullable, `study`, `goal`, `visibility`, dates | Un utilisateur lit/modifie son profil ; lecture publique limitée aux champs explicitement publics. Pas de téléphone public. |
| `user_blocks` | `blocker_id`, `blocked_id`, `created_at` | Le propriétaire gère ses blocages ; unicité par paire ; interdiction de se bloquer soi-même. |

Le profil reste simple : pas de CV complexe, pas de document obligatoire et pas de numéro de téléphone affiché.

### 2. Organisations et établissements

| Table | Champs principaux | Règles |
| --- | --- | --- |
| `organizations` | `id`, `owner_user_id`, `name`, `type`, `description`, `province`, `city`, `domain`, `verification_status`, dates | Le propriétaire gère sa fiche ; le statut de vérification est en lecture seule pour lui. |
| `organization_memberships` | `organization_id`, `user_id`, `membership_role`, `state`, dates | L'adhésion est créée par invitation ou validation serveur ; un membre ne s'ajoute pas lui-même. |
| `verification_requests` | `id`, `organization_id`, `submitted_by`, `status`, `reviewed_by`, `review_note`, dates | Le demandeur lit sa demande ; seuls les modérateurs autorisés peuvent statuer. Justificatifs dans un stockage privé, jamais dans une URL publique. |

Les universités et autres établissements peuvent être représentés comme des organisations de type approprié. Éviter de maintenir deux annuaires concurrents sans besoin produit confirmé.

### 3. Opportunités et candidatures

| Table | Champs principaux | Règles |
| --- | --- | --- |
| `opportunities` | `id`, `created_by`, `organization_id` nullable, `title`, `kind`, `province`, `city`, `description`, `status`, `deadline`, dates | Le public lit uniquement les annonces publiées et non expirées ; auteur gère ses brouillons et demandes de modification ; publication réservée à la modération. |
| `applications` | `id`, `opportunity_id`, `applicant_user_id`, `message`, `status`, dates | Candidat lit/modifie sa candidature selon les états autorisés ; annonceur ne lit que les candidatures à ses annonces ; unicité candidat/annonce si une seule candidature est autorisée. |

États de candidature proposés : `submitted`, `under_review`, `accepted`, `rejected`, `withdrawn`. Les transitions autorisées doivent être contrôlées côté serveur. Le produit doit confirmer si une candidature peut être modifiée après soumission et si plusieurs candidatures sont permises pour une même annonce.

### 4. Favoris et notifications

| Table | Champs principaux | Règles |
| --- | --- | --- |
| `favorites` | `user_id`, `opportunity_id`, `created_at` | Privé ; clé unique utilisateur/annonce. |
| `notifications` | `id`, `recipient_user_id`, `type`, `title`, `body`, `target_path`, `read_at`, `created_at` | Seul le destinataire lit et marque ses notifications ; aucune notification ne peut être créée librement par un utilisateur pour un autre. |

Les notifications initiales restent internes à l'application. E-mail, SMS et notifications push sont des extensions facultatives, à consentement explicite et après vérification des coûts.

### 5. Conversations, messages et signalements

| Table | Champs principaux | Règles |
| --- | --- | --- |
| `conversations` | `id`, `opportunity_id` nullable, `created_by`, dates | Visible uniquement aux membres. |
| `conversation_members` | `conversation_id`, `user_id`, `joined_at`, `left_at` nullable | Aucun ajout direct libre ; procédure d'invitation vérifiée côté serveur. |
| `messages` | `id`, `conversation_id`, `sender_id`, `content`, `created_at` | Lecture/écriture réservée aux membres non bloqués ; auteur imposé par la session ; validation et filtrage serveur. |
| `reports` | `id`, `reporter_id`, `opportunity_id` ou `message_id`, `reason`, `details`, `status`, dates | Déclarant lit son signalement ; modération seule traite les signalements. Une cible doit être fournie. |

Une conversation ne doit pas être créée uniquement pour envoyer un message à un inconnu sans contrôle de contexte. Les deux participants doivent être identifiés et l'invitation validée. Un blocage doit empêcher les nouveaux messages dans les deux sens.

### 6. Modération et audit

| Table | Champs principaux | Règles |
| --- | --- | --- |
| `moderator_roles` | `user_id`, `role`, `granted_by`, `created_at` | Aucun accès d'écriture depuis le client ; attribution par un processus administratif sécurisé. |
| `moderation_actions` | `id`, `moderator_id`, `target_type`, `target_id`, `action`, `reason`, `created_at` | Append-only ; seul le serveur écrit ; accès lecture limité aux modérateurs habilités. |

Actions envisagées : publier/refuser/retirer une annonce, classer un signalement, suspendre/réactiver un compte, accepter/refuser une vérification. Chaque opération doit revérifier le rôle, l'état courant et le motif avant d'écrire.

## Matrice d'accès à tester

| Ressource | Anonyme | Utilisateur propriétaire | Autre utilisateur | Modérateur autorisé |
| --- | --- | --- | --- | --- |
| Profil | Champs publics uniquement | Son profil | Champs publics uniquement | Lecture limitée au besoin |
| Annonce | Publiée uniquement | Ses annonces | Publiée uniquement | File de modération |
| Candidature | Aucune | Ses candidatures | Aucune | Accès limité selon procédure |
| Favori | Aucun | Ses favoris | Aucun | Aucun accès ordinaire |
| Notification | Aucune | Ses notifications | Aucune | Aucun accès ordinaire |
| Conversation/message | Aucun | Si membre | Aucun | Accès exceptionnel via procédure de signalement, journalisé |
| Organisation | Fiche publique | Fiche qu'il gère | Fiche publique | Vérification et modération |
| Signalement | Aucun | Ses signalements | Aucun | File de traitement |
| Rôle modérateur | Aucun | Aucun | Aucun | Lecture de son habilitation, écriture réservée au processus sécurisé |

## Ordre d'implémentation recommandé

1. Valider le fournisseur backend et créer un environnement de test NEXORA isolé, après autorisation explicite.
2. Définir les identifiants et les claims de session ; vérifier que les fonctions SQL utilisent bien l'identité authentifiée du fournisseur.
3. Créer profils, organisations, annonces et favoris avec RLS ; tester les accès anonymes et croisés.
4. Ajouter candidatures et notifications avec RLS et contraintes d'unicité.
5. Ajouter conversations et procédure d'invitation sécurisée avant d'activer la messagerie.
6. Ajouter signalements, rôles de modération, procédures de décision et journal d'audit.
7. Ajouter la vérification d'organisation et les justificatifs en stockage privé.
8. Brancher les écrans un parcours à la fois ; conserver le mode démonstration tant que le parcours réel n'est pas validé.

## Tests de sécurité obligatoires

- Visiteur anonyme : aucune donnée privée, aucune candidature, aucun message.
- Compte A et compte B : chacun ne lit ni ne modifie les ressources privées de l'autre.
- Compte A : ne peut pas changer son rôle, publier directement une annonce, s'ajouter à une conversation arbitraire, ni s'attribuer le badge vérifié.
- Compte annonceur : ne lit que les candidatures reçues sur ses propres annonces.
- Compte candidat : ne lit que ses propres candidatures.
- Compte modérateur : peut effectuer uniquement les actions explicitement autorisées ; chaque action est journalisée.
- Blocage : empêche l'envoi de nouveaux messages dans les deux sens.
- Signalement : un utilisateur ne peut ni consulter ni modifier le signalement d'un autre.
- Tests de suppression, expiration, changement d'état et répétition d'une même requête.
- Tests de migrations sur une base jetable, puis vérification des GRANT, RLS et fonctions.

## Décisions produit encore nécessaires

1. Confirmer les types d'organisation et si universités/écoles sont gérées dans le même annuaire.
2. Confirmer les statuts et règles de modification des candidatures.
3. Confirmer si une conversation est liée obligatoirement à une annonce ou peut être initiée depuis un profil organisationnel.
4. Définir la durée de conservation des candidatures, messages, justificatifs et signalements.
5. Définir qui peut attribuer le premier rôle de modérateur et comment protéger ce compte.

## Limites

Ce document n'est pas une migration SQL et ne doit pas être exécuté. Il ne crée ni compte, ni base, ni clé, ni service. Le brouillon SQL initial demeure non exécuté. Ne pas réutiliser les projets ou secrets de NAKAMA, ne pas activer de service payant et ne pas fusionner dans `main` sans autorisation expresse.
