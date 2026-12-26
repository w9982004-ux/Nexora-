# NEXORA — fonctions de démonstration et dépendances backend

Aucun backend n’est connecté. Toutes les données ci-dessous vivent en mémoire dans le navigateur et disparaissent au rechargement. L’interface le dit à chaque fois. Les contrats attendus sont décrits dans `src/services/backendContracts.ts` (`BACKEND_CONNECTED = false`).

| Parcours | Fonction de démonstration | Ce qui manque côté backend |
| --- | --- | --- |
| Inscription | `validateRegister` (`src/authForms.js`), `AccountDialog` | Création de compte, hachage du mot de passe, confirmation de l’e-mail, limitation des tentatives |
| Connexion | `validateLogin` | Session sécurisée (cookie HttpOnly ou jeton), déconnexion |
| Mot de passe oublié | `validateResetRequest` | Envoi d’un lien à usage unique et durée limitée, réponse identique que l’adresse existe ou non |
| Profil | `validateSimpleProfile`, `publicProfileView` | Table des profils, règles d’accès par visibilité (public, membres, privé), aucune coordonnée exposée |
| Publication, modification, suppression | `validatePublication`, `src/localPublications.js` | Table des annonces, propriétaire seul autorisé à modifier ou supprimer, revalidation serveur |
| Statuts | `src/publicationStatus.js` | Modération réelle (Publié / Refusé), expiration automatique |
| Candidature, demande de contact, réponse | `openConversation` (contexte d’annonce), `addOwnMessage`, résumé local au tableau de bord | Transmission réelle à l’annonceur, réponses, consentement, table de candidatures et statuts confirmés par le serveur |
| Messagerie | `src/messaging.js` | Stockage des messages, temps réel, états envoyé / reçu / lu (non affichés tant qu’ils n’existent pas) |
| Blocage | `setBlocked` | Blocage appliqué côté serveur dans les deux sens |
| Signalement | `reportConversation` | File de modération, traitement et suivi |
| Favoris | `src/favorites.js` | Déjà conservés localement dans le navigateur ; table utilisateur × annonce avec contrainte d’unicité et synchronisation de compte à créer |
| Notifications | `src/notifications.js` | Création serveur (réponses, messages, statuts, alertes), éventuellement push ou e-mail avec consentement |
| Activité récente | `src/activity.js` | Journal par utilisateur |

## Publication publique : barrière anti-fausses annonces

- Les données de démonstration restent séparées et ne sont jamais envoyées dans les listes publiques.
- Une annonce ne peut être affichée publiquement que si `verificationStatus === 'verified'`, si `sourceUrl` est une URL HTTPS valide, et si `verifiedAt` et `verifiedBy` sont renseignés par le processus de vérification habilité.
- Une URL HTTPS seule ne prouve pas l'authenticité : la personne chargée de vérifier doit confirmer l'organisateur, l'existence de l'offre, les critères, les dates, les avantages et le canal de candidature.
- Aucun enregistrement de démonstration actuel ne satisfait ces preuves ; les listes publiques restent donc vides plutôt que d'afficher des annonces inventées.

## Règles de sécurité à conserver

- Les numéros de téléphone restent refusés ou masqués, aussi côté serveur.
- Toutes les validations du navigateur sont refaites côté serveur.
- Les règles d’accès sont définies par utilisateur pour les profils, annonces, messages, favoris et notifications.
- Les mots de passe ne transitent qu’en HTTPS et ne sont jamais stockés en clair.


## Administration et organisations — état précis

Les écrans existent déjà, mais ils ne doivent pas être confondus avec des fonctions serveur :

- `src/pages/AdminPage.tsx` affiche des exemples fictifs et des éléments soumis dans la session. Les décisions de modération ne sont jamais exécutées.
- `src/pages/OrganizationsPage.tsx` gère un annuaire et un profil local. La demande de vérification est seulement préparée dans le navigateur.
- `BACKEND_CONNECTED` reste volontairement à `false`. Ne pas le passer à `true` avant que tous les services serveur et tests d'accès soient réellement opérationnels.

### État actuel du brouillon SQL — conversations

Le fichier `database/migrations/0001_nexora_schema_draft.sql` ne doit toujours pas être exécuté en l'état. Il contient désormais `public.start_conversation(text)`, une fonction `SECURITY DEFINER` qui crée, dans une transaction, la conversation et les deux appartenances (créateur + destinataire). Elle résout donc l'ancien problème technique d'absence d'ajout des membres.

Cette correction ne rend pas le parcours sûr : la fonction accepte actuellement tout destinataire possédant un profil, sans demande préalable acceptée, contexte d'annonce vérifié, contrôle de blocage bilatéral, déduplication ni limite de fréquence. Elle permet donc encore les prises de contact non sollicitées et les créations répétées.

Avant toute migration, remplacer ou renforcer ce parcours avec une fonction serveur transactionnelle qui :
- vérifie l'identité authentifiée du demandeur et l'existence d'un contexte autorisé ;
- crée d'abord une demande de contact en attente, ou n'ouvre une conversation qu'après consentement explicite du destinataire ;
- refuse tout contact si l'un des comptes a bloqué l'autre ;
- empêche les demandes/conversations actives en doublon et applique une limite de fréquence côté serveur ;
- n'ajoute jamais un membre à une conversation arbitraire ;
- est testée avec deux comptes distincts, un compte bloqué et un compte non membre.

Tant que ces contrôles et leurs tests ne sont pas présents, la messagerie backend reste bloquée et `BACKEND_CONNECTED` doit rester à `false`.

### Travaux backend nécessaires

1. Créer une table de rôles de modération séparée des profils. Le client ne peut ni s'attribuer un rôle ni modifier les rôles.
2. Exposer des opérations serveur de modération qui vérifient le rôle à chaque appel, imposent un motif lorsque requis et écrivent un journal d'audit immuable.
3. Ajouter les tables de candidatures et de notifications persistantes, avec politiques RLS par propriétaire et destinataire.
4. Ajouter les rattachements entre organisations, membres autorisés et opportunités. Le rattachement doit être vérifié côté serveur ; ne pas se fier au nom d'organisation fourni par le navigateur.
5. Ajouter un flux serveur de demande de vérification. Le statut « vérifié » et l'identité du vérificateur sont écrits uniquement par le serveur ; les justificatifs restent dans un stockage privé.
6. Ajouter une invitation sécurisée au second membre d'une conversation. Aucun utilisateur ne doit pouvoir s'ajouter lui-même à une conversation arbitraire.
7. Ajouter les procédures de blocage, signalement, traitement des signalements et notification du résultat.
8. Tester les accès avec un visiteur anonyme, deux comptes distincts et un compte modérateur ; vérifier les tentatives d'accès croisé et les changements de rôle falsifiés.

### Garde-fous

- Ne pas créer de projet, base, compte ou secret externe sans accord explicite.
- Ne pas utiliser les projets Supabase de NAKAMA.
- Ne pas activer de service payant.
- Ne pas activer les actions d'administration ou le badge « Vérifié » en mode démonstration.


## Mise à jour frontend — 26 décembre 2026

- Les favoris sont conservés sur l'appareil via le stockage local du navigateur. Ils ne sont pas liés à un compte et ne sont pas sauvegardés sur le serveur.
- Le tableau de bord calcule un aperçu des candidatures à partir des conversations de la session. Les libellés « À compléter » et « Motivation rédigée · locale » ne signifient jamais « envoyée », « reçue » ou « acceptée ».
- Le contrôle d'affichage des annonces publiques échoue désormais fermé en l'absence de backend connecté. Cette règle frontend ne remplace pas une autorisation côté serveur.
- Aucun service backend n'a été créé, aucun secret ajouté et aucune migration SQL exécutée.


## Réconciliation avec le brouillon SQL — 26 décembre 2026

La migration statique a évolué depuis certains paragraphes historiques de ce document. Cette section décrit l'état actuel du fichier `database/migrations/0001_nexora_schema_draft.sql` et prévaut sur toute formulation antérieure qui le contredirait :

- Une fonction `public.moderate_opportunity(uuid, text)` en `SECURITY DEFINER` et une table `public.moderator_accounts` existent désormais dans le brouillon. L'exécution est retirée à `PUBLIC` et au rôle anonyme, puis accordée au rôle authentifié ; la fonction contrôle que l'appelant est un modérateur actif et ne traite que les annonces `pending`.
- Cette procédure exige actuellement une URL commençant par HTTPS pour publier, puis inscrit le compte modérateur et l'horodatage. Elle ne vérifie pas automatiquement l'authenticité de la source : le contrôle humain de l'organisateur, des critères et des dates reste indispensable avant l'appel.
- Le brouillon possède maintenant les champs `source_url`, `verification_status`, `verified_by` et `verified_at`, ainsi que des privilèges par colonne qui empêchent les utilisateurs ordinaires de modifier les champs d'état et de vérification.
- La contrainte des signalements impose maintenant exactement une cible (`opportunity_id` ou `message_id`). La politique d'insertion vérifie également que l'annonce est publiée et non expirée, ou que le déclarant appartient à la conversation du message ciblé.
- Le problème de suppression des cibles signalées reste présent : les clés étrangères `ON DELETE SET NULL` peuvent faire violer la contrainte XOR et bloquer la suppression de la ressource. Une règle de conservation/anonymisation doit être décidée avant exécution.
- La fonction `public.start_conversation(text)` ajoute désormais le créateur et le correspondant à `conversation_members` dans une transaction. En revanche, elle ne vérifie pas le consentement, le contexte autorisé, les blocages, les doublons ni la fréquence des demandes. L'ancien défaut d'ajout des membres est corrigé dans le brouillon, mais le parcours reste trop permissif et la messagerie backend ne doit pas être activée.

Ces éléments restent du SQL de conception uniquement. Aucun serveur PostgreSQL/Neon n'a été configuré, aucune migration exécutée et aucune validation réelle des privilèges, de `SECURITY DEFINER`, de RLS ou des claims JWT n'a été effectuée. `BACKEND_CONNECTED` doit rester à `false`.
