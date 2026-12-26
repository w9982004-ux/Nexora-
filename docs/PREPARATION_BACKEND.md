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

### Blocage identifié dans le brouillon SQL — conversations

Le fichier `database/migrations/0001_nexora_schema_draft.sql` ne doit pas être exécuté en l'état. La politique `conversations_creator_insert` autorise la création de la ligne de conversation, mais aucune politique ne permet au créateur d'insérer son propre premier enregistrement dans `conversation_members`. Or la lecture d'une conversation et l'envoi de messages exigent déjà une appartenance. Le commentaire SQL prévoit une procédure d'invitation, mais celle-ci n'est pas encore définie.

Avant toute migration, il faudra ajouter une fonction serveur transactionnelle et contrôlée qui :
- vérifie que l'utilisateur authentifié crée la conversation ;
- crée la conversation et ajoute son créateur comme premier membre dans la même transaction ;
- ajoute ensuite un correspondant uniquement après vérification du droit d'invitation ;
- interdit l'ajout arbitraire d'un utilisateur à une conversation existante ;
- est testée avec deux comptes distincts et un compte non membre.

Tant que cette fonction et ses tests ne sont pas présents, la messagerie backend reste bloquée et `BACKEND_CONNECTED` doit rester à `false`.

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
