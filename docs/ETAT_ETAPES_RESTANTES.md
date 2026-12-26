# NEXORA — état des travaux et étapes restantes

Mise à jour : 26 décembre 2026  
Branche de travail : `build/nexora-foundation`

## État réel

Le dépôt contient un prototype frontend Vite/React, une suite de tests JavaScript, un workflow de vérification et un brouillon de migration PostgreSQL. Il ne constitue pas encore une plateforme connectée : aucun service d'authentification ni base NEXORA n'est actuellement relié à l'application.

Les annonces et organisations de démonstration sont fictives. Elles ne doivent jamais être présentées comme des offres ou bourses réelles.

## Déjà préparé dans le code

- Interface responsive et navigation de démonstration.
- Recherche et filtres locaux.
- Favoris et interactions de démonstration.
- Garde-fou frontend qui bloque les annonces tant que le backend de confiance n'est pas connecté et que la preuve de modération n'est pas présente.
- Brouillon SQL avec profils, établissements, opportunités, favoris, conversations, messages, signalements, règles RLS, contrôle de débit des messages et journal de modération.
- Workflows GitHub Actions pour tests, vérification TypeScript, build et aperçu de la branche de travail.

Attention : ces éléments préparatoires ne prouvent pas que les fonctionnalités serveur marchent. Le SQL n'a pas été exécuté ni testé sur une base.

## À faire — ordre recommandé

### P0 — Avant toute vraie utilisation
1. Choisir et confirmer une architecture backend gratuite et compatible avec le budget, l'authentification et l'hébergement. Ne créer aucun service payant.
2. Créer un environnement de test isolé et configurer les secrets hors du dépôt.
3. Aligner le contrat frontend/backend : statuts (`publie` côté garde-fou frontend contre `published` dans le brouillon SQL), noms de champs et format des identifiants. Ajouter un adaptateur explicite et des tests de contrat.
4. Finaliser le parcours sécurisé d'invitation des membres à une conversation ; les INSERT directs restent interdits.
5. Finaliser la modération : accès réservé, vérification humaine de la source et de l'organisation, preuve de contrôle et historique. Une URL HTTPS seule ne prouve pas qu'une bourse ou une annonce est authentique.
6. Exécuter la migration uniquement dans la base isolée après revue de compatibilité, puis tester RLS et privilèges avec un visiteur et au moins deux comptes distincts.
7. Brancher l'authentification réelle, les sessions et les profils ; vérifier qu'une connexion ne soit pas redemandée pour chaque activité.
8. Garder la publication réelle désactivée tant que les tests de modération et de sécurité ne passent pas.

### P1 — Fonctionnalités produit
9. Connecter les annonces réelles, leur soumission, leur édition en attente, leur expiration et leur archivage.
10. Ajouter les candidatures et leurs états.
11. Rendre les favoris persistants sur le serveur.
12. Connecter la messagerie privée, l'invitation contrôlée, la pagination et les limites d'envoi.
13. Ajouter les notifications persistantes.
14. Ajouter une file de signalements et un tableau de modération privé.
15. Ajouter les rattachements aux universités et leur vérification, si ce parcours est confirmé.
16. Vérifier les filtres RDC : province, ville et établissement ; traiter les dates limites selon le jour civil de Kinshasa.

### P1 — Qualité et confiance
17. Ajouter des tests d'intégration et tests négatifs RLS : A ne lit/modifie pas les données de B ; un non-membre ne lit pas une conversation ; un membre ne peut pas s'auto-attribuer un rôle ; un auteur ne peut pas publier lui-même.
18. Ajouter tests navigateur sur Android/mobile et ordinateur, accessibilité clavier, formulaires, états vides et erreurs réseau.
19. Ajouter un fichier de verrouillage des dépendances et un `.env.example` sans secrets, une fois le backend choisi.
20. Tester sauvegarde, restauration, suppression de compte et gestion des données personnelles.
21. Vérifier les alertes de sécurité et les performances avec des requêtes réelles.

### P2 — Après validation du cœur de plateforme
22. Étudier Illico Cash uniquement après confirmation des conditions marchandes, des coûts et d'un environnement de test ; aucun paiement ne doit être simulé comme confirmé.
23. Préparer les règles de publication, les conditions d'utilisation, la confidentialité et le support.
24. Effectuer une recette complète avec de vrais comptes de test et des offres vérifiées avant toute ouverture publique.
25. Demander l'autorisation explicite avant toute fusion vers `main` ou tout déploiement de production.

## Ce qui n'est pas validé

- Aucune migration SQL exécutée.
- Aucune authentification réelle ni session persistante connectée.
- Aucune messagerie, candidature, notification ou sauvegarde de favoris réellement connectée.
- Aucune annonce ou bourse de démonstration authentifiée comme réelle.
- Aucun test de sécurité RLS effectué sur un serveur.
- Aucun paiement activé.

## Règles de travail

Continuer uniquement sur `build/nexora-foundation`. Ne pas modifier `main`, ne pas fusionner, ne pas déployer en production, ne pas créer de service payant et ne pas présenter les données fictives comme réelles sans autorisation et vérification.
