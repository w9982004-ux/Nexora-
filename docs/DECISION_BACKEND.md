# NEXORA — décision et préparation du backend isolé

Date : 30 décembre 2026  
Dépôt : `w9982004-ux/Nexora-`  
Branche cible : `build/nexora-foundation`  
Statut : architecture choisie et documentée ; aucun service externe créé ou connecté.

## 1. Décision arrêtée

Le backend retenu pour NEXORA est **Neon Postgres + Managed Better Auth + Neon Data API**.

Cette architecture correspond au brouillon SQL déjà présent dans `database/migrations/0001_nexora_schema_draft.sql`. Elle évite d'introduire un second fournisseur et surtout de mélanger NEXORA avec les ressources Supabase de NAKAMA.

- **Neon Postgres** : base relationnelle des profils, établissements, annonces, favoris, candidatures, demandes de contact, conversations, messages, signalements et journaux.
- **Managed Better Auth** : inscription, connexion, sessions et identité des comptes.
- **Neon Data API** : accès HTTPS à PostgreSQL avec JWT.
- **PostgreSQL RLS** : contrôle des accès aux lignes côté base. Masquer un bouton dans l'interface ne protège pas les données.

## 2. Isolation obligatoire

Projet à créer manuellement : `nexora-dev`  
Usage : développement et tests uniquement.

Règles :
1. Projet Neon distinct de NAKAMA.
2. Aucun partage d'identifiants, de base, d'URL, de clés ou d'utilisateurs avec NAKAMA.
3. Aucune connexion à une base de production.
4. Aucun secret, mot de passe, jeton privé ou chaîne de connexion PostgreSQL dans GitHub.
5. Aucun secret d'administration dans le bundle du navigateur ou une variable `VITE_*`.
6. Les migrations ne seront exécutées qu'après revue, sur la base de test NEXORA.
7. Aucun paiement, abonnement ou changement de forfait automatique.

## 3. Coût et limites du plan gratuit

La documentation officielle Neon consultée le 30 décembre 2026 annonce un plan Free à **0 USD/mois**, sans carte bancaire requise. Les quotas principaux sont :
- 100 heures-CU de calcul par projet et par mois ;
- 1 Go de stockage PostgreSQL par projet ;
- 5 Go de transfert réseau public par projet et par mois ;
- jusqu'à 10 branches par projet ;
- calcul suspendu après 5 minutes d'inactivité ;
- Managed Better Auth jusqu'à 60 000 utilisateurs actifs mensuels par projet.

Si un quota est atteint, le service concerné peut être suspendu ou les écritures peuvent échouer jusqu'au renouvellement du quota ou à une action de l'utilisateur. Le plan gratuit convient à la préparation et aux tests initiaux ; il ne garantit pas une disponibilité de production. **Aucun passage à une offre payante ne sera effectué sans autorisation explicite.**

## 4. Architecture de connexion prévue

1. Les visiteurs consultent les annonces publiques sans compte.
2. Les actions personnelles nécessitent une session Managed Better Auth.
3. L'application récupère le JWT de la session.
4. Les requêtes Data API transmettent ce JWT.
5. PostgreSQL utilise le claim JWT `sub` via `auth.user_id()` pour appliquer les politiques RLS.
6. La modération, les décisions de candidature et la création d'une conversation après consentement passent par des fonctions serveur contrôlées.

Le navigateur ne doit jamais recevoir de chaîne de connexion PostgreSQL ni de secret privilégié.

## 5. État réel du dépôt

| Élément | État |
|---|---|
| Choix Neon + Managed Better Auth + Data API | Décision prise et documentée |
| Brouillon de migration PostgreSQL | Présent, non exécuté |
| Politiques RLS | Présentes dans le brouillon, non testées sur un serveur |
| Fonctions sensibles (invitation, modération) | Incomplètes |
| SDK Neon / Better Auth dans `package.json` | Absent |
| Fichier `.env.example` | Absent |
| Projet Neon NEXORA | Non créé / non connecté |
| Authentification réelle | Non active |
| Données de production | Aucune connexion configurée |

## 6. Étapes de préparation suivantes

1. L'utilisateur crée manuellement `nexora-dev` dans Neon et vérifie que le plan affiché est bien Free à 0 USD.
2. Il active Managed Better Auth et la Data API dans ce projet de test.
3. Les paramètres non secrets sont relevés ; les secrets restent privés.
4. Un exemple d'environnement sans vraie valeur secrète est préparé.
5. Le schéma SQL est revu et complété selon les parcours confirmés.
6. Les migrations sont exécutées uniquement dans la base de test NEXORA.
7. RLS, rôles, fonctions privilégiées et accès croisés sont testés avec au moins deux comptes.
8. Le frontend est connecté progressivement, après validation des tests.

La création du projet externe nécessite une action dans le compte Neon de l'utilisateur. Ce document ne prétend pas que cette création a déjà été faite.

## 7. Sources officielles

- Plans et quotas : https://neon.com/docs/introduction/plans
- Démarrage Data API et JWT `sub` : https://neon.com/docs/data-api/get-started
- Fournisseur d'authentification Data API : https://neon.com/docs/data-api/manage

## Conclusion

Le choix technique est arrêté : **Neon + Managed Better Auth + Neon Data API**, dans un projet NEXORA indépendant. Le projet externe n'est pas encore créé, l'application n'est pas connectée et aucune migration n'a été exécutée. Ces actions restent séparées afin d'éviter tout mélange avec NAKAMA et tout coût non autorisé.
