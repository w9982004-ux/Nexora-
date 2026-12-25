# NEXORA — décision technique backend (préparation)

Date : 25 décembre 2026  
Dépôt : `w9982004-ux/Nexora-`  
Branche autorisée : `build/nexora-foundation`

## Décision de préparation

Neon est retenu comme **candidat technique prioritaire**, sous réserve de validation du compte et des conditions d'utilisation. Aucun projet Neon n'a été créé ou relié à ce dépôt. Cette décision documentaire n'active aucun service.

Motifs :
- PostgreSQL séparé des projets NAKAMA déjà présents dans le compte Supabase connecté.
- Offre Free annoncée à 0 USD, sans carte bancaire requise selon la page tarifaire consultée.
- Managed Better Auth inclus jusqu'à 60 000 utilisateurs actifs mensuels par projet.
- Neon Data API utilisable depuis une application React/Vite, avec JWT et Row-Level Security PostgreSQL.
- Le SDK `@neon/neon-js` réunit l'authentification et l'accès à la Data API.

Sources officielles consultées le 25 décembre 2026 :
- https://neon.com/docs/introduction/plans
- https://neon.com/docs/auth/overview
- https://neon.com/docs/data-api/overview
- https://neon.com/docs/data-api/access-control
- https://neon.com/docs/reference/javascript-sdk

## Limites du forfait gratuit à surveiller

- 100 CU-heures par projet et par mois.
- 1 Go de stockage PostgreSQL par projet (jusqu'à 20 Go cumulés sur le compte).
- 5 Go de transfert réseau public par projet et par mois.
- Calcul suspendu après 5 minutes d'inactivité.
- Jusqu'à 60 000 utilisateurs actifs mensuels pour Managed Better Auth.
- Le forfait gratuit ne fournit pas de garantie de disponibilité de niveau production.

Le dépassement des quotas peut nécessiter une réduction d'usage ou une validation explicite avant tout passage à un forfait payant. Ne jamais activer une option payante automatiquement.

## Architecture cible compatible avec le dépôt actuel

Le dépôt utilise React 18 + TypeScript + Vite et n'a pas de serveur applicatif. Le branchement prévu est donc :

1. React/Vite utilise `@neon/neon-js` avec une URL HTTPS publique Neon fournie par le projet.
2. Managed Better Auth gère les inscriptions, connexions, sessions et jetons.
3. Neon Data API expose les opérations PostgreSQL via HTTPS.
4. Les permissions PostgreSQL (`GRANT`) et les politiques RLS limitent les données accessibles à chaque rôle.
5. Aucun mot de passe PostgreSQL, secret serveur ou clé API Neon ne doit être placé dans une variable `VITE_*` ou dans le dépôt.

La valeur `VITE_NEON_DATABASE_URL` documentée par Neon est une URL HTTPS destinée au client Data API, pas une chaîne de connexion PostgreSQL contenant un mot de passe.

## Ordre d'implémentation après disponibilité du projet

### Étape 1 — environnement isolé
- Créer un projet Neon dédié à NEXORA dans une région AWS disponible et adaptée.
- Activer Managed Better Auth et la Data API sur la branche de test.
- Ajouter uniquement l'URL HTTPS publique attendue dans les variables d'environnement de l'aperçu.
- Garder les secrets d'administration hors du navigateur et hors de GitHub.

### Étape 2 — schéma minimal
Créer d'abord les tables :
- `profiles` : profil court, sans CV ni document obligatoire ;
- `institutions` : établissements et localisation ;
- `opportunities` : annonces et statuts de modération ;
- `favorites` : favoris privés ;
- `conversations`, `conversation_members`, `messages` : messagerie interne ;
- `reports` : signalements privés.

Les candidatures et notifications persistantes seront ajoutées après validation des premiers parcours. Les paiements restent hors périmètre de cette première intégration.

### Étape 3 — sécurité avant données réelles
- Activer RLS sur chaque table exposée par la Data API.
- Ne donner aux visiteurs anonymes que la lecture des annonces publiées et des établissements vérifiés.
- Autoriser chaque membre à lire et modifier uniquement son propre profil.
- Restreindre favoris et notifications à leur propriétaire.
- Restreindre messages et conversations aux membres de la conversation.
- Ne pas laisser les utilisateurs définir eux-mêmes un statut administrateur ou une annonce vérifiée.
- Tester explicitement les accès anonymes, les accès d'un autre compte et les tentatives de modification non autorisées.
- Ne jamais exposer de numéro de téléphone privé.

### Étape 4 — migration progressive de l'interface
- Remplacer d'abord le formulaire de démonstration de connexion/inscription.
- Charger ensuite les annonces publiques depuis la base.
- Migrer les profils, puis favoris, puis conversations et messages.
- Garder un état de chargement, des erreurs compréhensibles et un mode vide.
- Ne supprimer les données fictives qu'après validation de chaque parcours réel.

## État actuel vérifié

- Aucun SDK Neon ni Supabase dans `package.json`.
- Aucun projet NEXORA n'a été identifié dans le compte Supabase connecté.
- Les deux projets Supabase visibles sont réservés à NAKAMA ; ils ne doivent pas être réutilisés pour NEXORA.
- Les formulaires de compte dans `src/App.tsx` affichent explicitement qu'ils sont des démonstrations et n'effectuent aucune requête.
- Les favoris, profils, notifications et messages restent locaux à la page.
- Aucun identifiant Neon, secret, URL de base ou table NEXORA n'a été créé.

## Garde-fous

- Travailler uniquement sur `build/nexora-foundation`.
- Ne pas modifier ni fusionner `main` sans autorisation explicite.
- Ne pas modifier NAKAMA ni ses bases Supabase.
- Ne pas activer de service payant ni ajouter de carte bancaire.
- Ne pas envoyer de tâche ou de prompt à Lovable jusqu'à nouvel ordre.
- Ne pas annoncer l'authentification ou la messagerie comme opérationnelles avant des tests réels.
