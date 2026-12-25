# NEXORA — état actuel vérifié

Date de vérification : 23 décembre 2026

## Périmètre de travail

- Dépôt : `w9982004-ux/Nexora-`.
- Branche de travail autorisée : `build/nexora-foundation`.
- La branche `main` ne doit pas être modifiée ni fusionnée sans accord explicite.
- Aucun déploiement de production ni service payant ne doit être activé dans le cadre de cette préparation.

## Vérification automatisée

Le commit `5a0ba0af88f6bcd26ed51a19aa7e2e2a4ba4aeb8` a déclenché le workflow GitHub Actions **Verify NEXORA**, exécution n°102 (run ID `51441349183`).

Résultat observé : **succès**.

Étapes terminées avec succès :
- installation des dépendances avec `npm install` ;
- tests automatisés avec `npm test` ;
- vérification TypeScript et génération du bundle Vite avec `npm run build`.

Cette réussite valide le commit associé à cette exécution. Elle ne constitue pas une validation de commits ultérieurs qui n'auraient pas encore leur propre exécution CI.

## État technique constaté

- Application React 18, TypeScript et Vite.
- Les tests automatisés utilisent le module natif `node:test`.
- Le workflow est déclenché sur les pushes de `build/nexora-foundation` et les pull requests vers `main`.
- Aucun fichier `package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock` n'a été trouvé dans l'état examiné. Le workflow conserve donc `npm install` ; ne pas le remplacer par `npm ci` avant d'avoir généré et vérifié un vrai fichier de verrouillage.
- Le `package.json` examiné ne contient pas de SDK Supabase ou Firebase. Cela ne suffit pas à déterminer si Lovable Cloud est activé : cet état doit être vérifié dans les paramètres du projet Lovable, sans activer de service ni lancer de migration.

## Fonctionnalités et limites à conserver

- Consultation des annonces publiques sans compte.
- Profil court : nom affiché, localisation, établissement facultatif, filière et objectif ; aucun CV ni document obligatoire.
- Messagerie prévue en interne, sans publication de numéros privés.
- Les annonces, profils et établissements présents dans la maquette restent des données fictives.
- Les favoris, messages et formulaires de compte restent des démonstrations locales ; ils ne créent pas encore de comptes ni de données serveur.
- Les règles RLS, l'authentification réelle, les candidatures et la modération côté serveur ne sont pas encore opérationnelles.

## Prochaines étapes sûres

1. Continuer les corrections et tests directement sur `build/nexora-foundation`, sans utiliser Lovable jusqu'à nouvel ordre.
2. Choisir et connecter un backend NEXORA isolé, sans réutiliser les projets Supabase de NAKAMA.
3. Avant toute migration, tester le schéma SQL dans une base de test dédiée et vérifier les politiques RLS avec des utilisateurs distincts.
4. Ajouter une procédure serveur d'invitation aux conversations, puis tester les accès privés et publics.
5. Brancher progressivement l'authentification et les données persistantes après validation du backend.

Aucune étape ci-dessus n'autorise une fusion dans `main`, un changement de production, l'activation d'un service payant ou une migration non validée.


## Navigation des fiches d'opportunités — tests ajoutés

La lecture des fragments URL des fiches est isolée dans `src/opportunityNavigation.js` et utilisée par `src/App.tsx`.

La suite `tests/opportunityNavigation.test.js` vérifie :
- la lecture d'un identifiant de fiche valide ;
- le refus d'un identifiant absent du catalogue ;
- le refus des fragments mal formés ou comportant un suffixe inattendu ;
- le refus des types d'entrée invalides ;
- la construction du fragment URL ;
- le refus des identifiants non positifs ou non entiers.

Ces tests sont ajoutés à la suite existante lancée par `npm test`. La CI GitHub Actions du commit `7c4564b3fe4e67295430b183e26c3b30943299e2` a réussi : installation des dépendances, tests automatisés, vérification TypeScript et compilation du bundle de production.


## Audit des parcours utilisateurs — 24 décembre 2026

Parcours vérifiés dans un navigateur Chromium réel, en 360 × 740 (Android) et 1280 × 832 (ordinateur) : 42 vérifications par format, toutes réussies.

Corrections :
- **Recherche** : la recherche de l'accueil reste sur Découvrir et affiche toutes les catégories (avant : « bourse » donnait 0 résultat). La recherche couvre aussi l'étiquette et la catégorie.
- **Emplois & offres** : filtres province et ville visibles (avant : appliqués mais cachés), filtres par type (Stage, Temps partiel, Mission courte), bouton Réinitialiser, compteur de résultats.
- **Universités** : section « Bourses et programmes » filtrée par la même recherche et la même localisation.
- **Navigation** : chaque page a son adresse (`#emplois`, `#universites`, `#messages`, `#favoris`, `#profil`, `#aide`). Le bouton Retour et le rechargement fonctionnent. Fil d'Ariane « Fiche détaillée » sur une fiche. Une fiche inexistante affiche un message et un bouton de retour. Retour en haut de page à chaque changement de page.
- **Favoris** : confirmation visible à l'écran (en plus de l'annonce pour lecteurs d'écran).
- **Messagerie** : les numéros de téléphone (8 chiffres ou plus, formats +243, 00243, espaces, points, tirets, parenthèses) sont remplacés par « [numéro masqué] » avec un avertissement ; les années universitaires (2026-2027) ne sont pas masquées. Bouton « Écrire un message » sur les profils étudiants. Aperçu de la conversation mis à jour.
- **Profil simple** : création et modification locales (nom affiché, province, ville, établissement facultatif, filière, objectif), validation champ par champ, refus des numéros de téléphone. Aucun CV ni document.
- **Mobile** : débordement horizontal de la page Découvrir corrigé ; pastille de localisation vide masquée sur mobile.
- **Notifications** : démonstration locale uniquement (cloche avec compteur, « Tout marquer comme lu »), générée par les actions dans la page. Aucun envoi push, SMS ou e-mail ; tout disparaît au rechargement.

Limites inchangées : profils, favoris, messages et notifications restent en mémoire dans la page, sans compte ni serveur. Les annonces ne sont pas reliées à une université précise : le filtre par université s'applique aux profils étudiants et à l'annuaire des établissements.

Nouveaux modules testés : `src/pageRoutes.js`, `src/privacy.js`, `src/simpleProfile.js`, `src/notifications.js` ; `src/opportunityDirectory.js` étendu. `npm test` : 55 tests réussis. `npm run build` : réussi.


## Vérification et sécurité — 25 décembre 2026

- Dernier commit vérifié : `fdf7b34d43f3c393d42db8befc8212a2c9d8cd74`.
- CI `Verify NEXORA` n°125 : succès ; installation, tests automatisés, TypeScript et build réussis.
- Preview GitHub Pages n°6 : build et déploiement terminés avec succès.
- La branche `build/nexora-foundation` est en avance de 138 commits sur `main`, sans retard ; aucune fusion n'a été faite.
- Le brouillon SQL `database/migrations/0001_nexora_schema_draft.sql` n'a pas été exécuté sur un serveur.
- L'insertion directe d'un membre dans une conversation a été retirée. L'ajout d'un correspondant attend une procédure serveur d'invitation sécurisée.
- L'authentification, les annonces, profils, favoris et messages restent des démonstrations locales ; aucun backend NEXORA n'est connecté.
