# NEXORA — état actuel vérifié

Date de vérification : 25 décembre 2026

## Périmètre de travail

- Dépôt : `w9982004-ux/Nexora-`.
- Branche de travail autorisée : `build/nexora-foundation`.
- La branche `main` ne doit pas être modifiée ni fusionnée sans accord explicite.
- Aucun déploiement de production ni service payant ne doit être activé dans le cadre de cette préparation.
- Aucun travail Lovable jusqu'à nouvel ordre.

## Vérification automatisée la plus récente

Le commit `ac0aa79c6650baab374ccc071bd0205d4b4cb715` (rapport d'audit SQL complété) a ses deux workflows terminés avec succès :

- **Verify NEXORA**, exécution n°129, run ID `51827968514` : installation, tests automatisés, vérification TypeScript et build réussis.
- **Preview GitHub Pages**, exécution n°10, run ID `51827968459` : tests, vérification TypeScript, build, création de l'artefact et déploiement réussis.

Les étapes de chaque job ont été vérifiées. Cela valide le code et la construction de l'aperçu sur ce commit. Cela ne valide pas l'authentification réelle, le SQL contre un serveur PostgreSQL, ni les accès RLS.

Le commit de documentation `ad25b0e11ecb53af1e2882ea4c5a269eafcaa9f9` a également passé Verify NEXORA (exécution n°128). Son job Pages a été annulé lorsqu'un nouveau déploiement a pris le relais ; le commit suivant `ac0aa79` dispose bien d'un déploiement Pages réussi.

## État technique constaté

- Application React 18, TypeScript et Vite.
- Tests automatisés avec le module natif `node:test`.
- Aucun fichier `package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock` n'a été trouvé dans l'état examiné. Le workflow conserve donc `npm install` ; ne pas le remplacer par `npm ci` avant d'avoir généré et vérifié un vrai fichier de verrouillage.
- Le `package.json` ne contient pas de SDK de backend ni de fournisseur d'authentification. Aucun backend NEXORA n'est connecté.
- Le SQL `database/migrations/0001_nexora_schema_draft.sql` reste un brouillon non exécuté.

## Fonctionnalités et limites à conserver

- Consultation des annonces publiques sans compte.
- Profil court : nom affiché, localisation, établissement facultatif, filière et objectif ; aucun CV ni document obligatoire.
- Messagerie prévue en interne, sans publication de numéros privés.
- Les annonces, profils et établissements présents dans la maquette restent des données fictives.
- Les favoris, messages et formulaires de compte restent des démonstrations locales ; ils ne créent pas encore de comptes ni de données serveur.
- Les règles RLS, l'authentification réelle, les candidatures et la modération côté serveur ne sont pas encore opérationnelles.

## Audit des parcours utilisateurs — 24 décembre 2026

Parcours vérifiés dans un navigateur Chromium réel, en 360 × 740 (Android) et 1280 × 832 (ordinateur) : 42 vérifications par format, toutes réussies.

Corrections :
- **Recherche** : la recherche de l'accueil reste sur Découvrir et affiche toutes les catégories ; elle couvre aussi l'étiquette et la catégorie.
- **Emplois & offres** : filtres province et ville visibles, filtres par type, bouton Réinitialiser, compteur de résultats.
- **Universités** : section « Bourses et programmes » filtrée avec la même recherche et la même localisation.
- **Navigation** : chaque page a son adresse ; Retour et rechargement fonctionnent ; fiche détaillée, fiche inexistante et retour en haut de page gérés.
- **Favoris** : confirmation visible à l'écran.
- **Messagerie** : les numéros de téléphone détectés sont masqués ; les années universitaires ne sont pas masquées. Le bouton « Écrire un message » est présent sur les profils étudiants.
- **Profil simple** : création et modification locales, validation champ par champ, refus des numéros de téléphone. Aucun CV ni document.
- **Mobile** : débordement horizontal de Découvrir corrigé.
- **Notifications** : démonstration locale uniquement ; aucun envoi push, SMS ou e-mail ; tout disparaît au rechargement.

Limites inchangées : profils, favoris, messages et notifications restent en mémoire dans la page, sans compte ni serveur. Les annonces ne sont pas reliées à une université précise.

## Revue statique de sécurité SQL — 25 décembre 2026

Le rapport `docs/AUDIT_SECURITE_SQL.md` consigne les contrôles et blocages repérés, y compris les écarts entre le schéma minimal et le plan fonctionnel. Points à résoudre avant toute connexion :
- procédure serveur sécurisée pour inviter le second membre d'une conversation ;
- procédure de modération côté serveur ;
- mise à jour automatique des champs `updated_at` ;
- index à déterminer à partir des requêtes réelles ;
- stratégie de migrations versionnées et tests RLS avec deux comptes distincts ;
- conception des tables de candidatures, notifications persistantes et rattachements institutionnels.

Aucune migration n'a été exécutée et aucun projet Supabase de NAKAMA n'a été réutilisé.

## Prochaines étapes sûres

1. Continuer les contrôles et corrections sur `build/nexora-foundation`.
2. Établir un backend NEXORA isolé avant d'ajouter une authentification réelle.
3. Tester le schéma SQL et les politiques RLS dans une base dédiée avant toute migration.
4. Ajouter une procédure serveur d'invitation aux conversations et une procédure de modération.
5. Brancher progressivement l'authentification et les données persistantes après validation.

Aucune étape ci-dessus n'autorise une fusion dans `main`, un changement de production, l'activation d'un service payant ou une migration non validée.


## Mise à jour de vérification — 26 décembre 2026

État confirmé sur la branche autorisée :

- HEAD vérifié : `7e29c6afaf0ebb87b2c4bb5eec6d9f6e4ffea33f` (`Clarify public listing verification status`).
- Workflow **Verify NEXORA**, run `51956420017` : terminé avec succès. Installation, tests automatisés, contrôle TypeScript et build réussis.
- Workflow **Preview GitHub Pages**, run `51956420077` : terminé avec succès. Tests, TypeScript, build, artefact et déploiement réussis.
- La barrière d'affichage public a été clarifiée : les exemples fictifs ne sont pas présentés comme des offres réelles. Les résultats publics restent vides tant qu'une vérification serveur traçable n'existe pas.
- Les favoris sont encore uniquement conservés dans l'état React de la page. Ils disparaissent au rechargement ; aucune persistance par compte n'est disponible.
- Les formulaires d'inscription/connexion, profils, annonces, organisations, conversations, messages, notifications et modération restent des démonstrations locales.
- Aucun backend NEXORA n'est connecté ; aucun SQL n'a été exécuté ; aucun service payant n'a été activé.

### Prochaine séquence de travail

1. Poursuivre l'audit frontend mobile et clavier sans prétendre rendre les données persistantes.
2. Préparer le branchement backend uniquement après création/autorisation explicite d'un environnement NEXORA isolé et gratuit.
3. Valider le schéma et les procédures serveur (conversation, modération) avant d'activer les parcours correspondants.
4. Refaire les tests automatisés et le build sur chaque commit.

Cette mise à jour ne change aucune règle de protection : pas de modification de `main`, pas de fusion, pas de production, pas de service payant, pas de Lovable et aucune réutilisation de NAKAMA.

## Mise à jour — 26 décembre 2026 (favoris persistants sur l'appareil)

- HEAD de la branche `build/nexora-foundation` : `71f8d36f2bb270c62a6f65d1bf77022fcc3a42c1`.
- Les favoris sont désormais enregistrés dans le stockage local du navigateur et restaurés après actualisation.
- Les données invalides et les doublons sont ignorés ; une erreur d'accès au stockage ne doit pas faire planter l'application.
- Cette persistance est limitée à l'appareil et au navigateur. Elle n'est **pas synchronisée avec un compte**, ne constitue pas une sauvegarde serveur et peut être effacée avec les données du navigateur.
- Tests dédiés ajoutés pour la restauration, l'écriture, les données malformées et les erreurs de stockage.
- **Verify NEXORA**, run `51957128917` : succès. Installation, tests automatisés, TypeScript et build réussis.
- **Preview GitHub Pages**, run `51957128924` : succès. Build, artefact et déploiement réussis sur le même commit.

### Limites toujours présentes

Les profils, annonces, organisations, conversations, messages et notifications ne sont pas encore persistés côté serveur. Les formulaires de compte ne créent pas encore de véritables comptes. Les exemples d'opportunités ne doivent pas être présentés comme des annonces vérifiées. Aucun backend NEXORA n'est connecté et aucun SQL n'a été exécuté.

La suite reste : audit des parcours de profil et de publication, puis backend NEXORA isolé et gratuit uniquement lorsqu'un environnement dédié sera autorisé. Pas de changement de `main`, pas de fusion, pas de production, pas de service payant, pas de Lovable et aucune réutilisation de NAKAMA.


## Mise à jour sécurité — 26 décembre 2026 (barrière des annonces publiques)

- L'audit a trouvé une faiblesse dans le contrôle frontend : un objet pouvait se déclarer « vérifié » avec une simple chaîne `verifiedBy`, même si aucun backend de confiance n'était connecté.
- Le contrôle est désormais fermé par défaut : sans backend connecté, aucune annonce ne passe. Avec un backend connecté, le marqueur réservé `verifiedBy: "serveur"`, le statut vérifié, une date d'audit valide et une source HTTPS sont requis.
- Les tests couvrent explicitement le refus des données fictives, en attente, non vérifiées, des métadonnées de modération auto-déclarées et des URL invalides.
- Cette barrière frontend complète mais ne remplace pas les contrôles serveur : le futur backend devra écrire lui-même les champs de vérification et interdire leur modification par les comptes ordinaires.


## Mise à jour — 26 décembre 2026 (candidatures, favoris et contrôle des annonces)

- HEAD vérifié avant cette mise à jour documentaire : `9ea62d001b30fe06f68147c46a45f51205a0b9c4`.
- **Candidatures** : le tableau de bord détecte les échanges explicitement ouverts avec l'intention `candidature` et distingue « À compléter » de « Motivation rédigée · locale ». Cela ne transmet aucune candidature et ne confirme aucune réception. Les conversations restent temporaires dans la session.
- **Favoris** : les favoris sont maintenant conservés dans le stockage local du navigateur et restaurés après actualisation. Ce n'est ni une synchronisation de compte ni une sauvegarde serveur. Les identifiants et dates invalides sont refusés ; un stockage absent ou bloqué ne doit pas faire planter l'application.
- **Annonces publiques** : la barrière frontend est désormais fermée par défaut. Sans backend connecté, aucune annonce n'est rendue publique. Les métadonnées de vérification auto-déclarées par un utilisateur ne suffisent pas. Le futur serveur devra imposer lui-même la vérification et ses champs d'audit.
- **Verify NEXORA**, run `51958015987` : succès. Installation, tests automatisés, TypeScript et build réussis.
- **Preview GitHub Pages**, run `51958015983` : succès. Tests, TypeScript, build, artefact et déploiement réussis sur le même commit.
- Aperçu mis à jour : https://w9982004-ux.github.io/Nexora/ (préversion de démonstration uniquement).

### Limites inchangées

Aucun backend NEXORA n'est connecté. Les profils, annonces, organisations, conversations, messages, candidatures et notifications ne sont pas persistés côté serveur. Les favoris seuls ont une persistance locale sur l'appareil. Les formulaires de compte ne créent pas de vrais comptes. Aucune migration SQL n'a été exécutée.

Les prochaines priorités restent l'audit des formulaires et du parcours de profil, puis la création éventuelle d'un backend NEXORA isolé et gratuit après autorisation explicite. Aucun service externe n'est créé dans cette étape.

Les protections restent inchangées : branche `build/nexora-foundation` uniquement, aucun changement de `main`, aucune fusion, aucune production, aucun service payant, aucun travail Lovable et aucune réutilisation de NAKAMA.


## Audit publication — 26 décembre 2026 (statut public explicite)

- L'audit a identifié un défaut de fermeture : une annonce sans champ `status` explicite était interprétée comme « publiée » par le calcul du cycle de vie. Cela contredisait la règle selon laquelle seules les annonces explicitement publiées peuvent entrer dans l'annuaire.
- Correction dans `src/publicationStatus.js` : un statut absent ou inconnu devient désormais `inconnu` et ne peut pas être rendu public. Seul le statut explicite `publie` peut passer le filtre public ; les annonces expirées restent masquées par défaut.
- Tests renforcés dans `tests/publicationStatus.test.js` et `tests/opportunityDirectory.test.js`, avec des cas sans statut et avec statut arbitraire. Les fixtures de test positives déclarent maintenant explicitement leur statut publié.
- Les contrôles de formulaire restent des contrôles de saisie côté navigateur. Un lien HTTPS saisi dans une annonce de bourse n'est pas une preuve d'authenticité : la provenance et l'existence de l'offre devront être contrôlées par un modérateur via le backend avant toute publication.
- Les publications et profils d'organisation créés dans l'aperçu restent locaux à la session ; aucune annonce utilisateur n'est publiée ni vérifiée réellement.

La correction est enregistrée sur `build/nexora-foundation`. Les workflows de tests et d'aperçu doivent être vérifiés avant de considérer cette étape comme validée.


## Audit sécurité complémentaire — 26 décembre 2026 (organisations et sources de bourses)

- **Rattachement des annonces aux organisations** : le frontend associe encore les publications au nom exact de la structure. Ce mécanisme sert uniquement à l’affichage de la maquette ; il ne prouve ni l’identité de l’organisation ni le droit d’un compte à publier en son nom. Des noms identiques peuvent créer une association ambiguë.
- **Contrôle requis avant activation réelle** : le backend devra attribuer un identifiant stable à chaque organisation, enregistrer les membres autorisés dans une relation dédiée et vérifier côté serveur les droits à chaque création, modification, soumission ou retrait d’annonce. Les changements sensibles devront être journalisés. Une valeur envoyée par le navigateur ne constitue jamais une preuve d’appartenance.
- **Profils d’organisation** : le formulaire actuel prépare un profil dans la session locale. La demande de vérification n’est pas transmise et aucun compte organisationnel réel n’est créé.
- **Bourses et liens sources** : le formulaire accepte uniquement une adresse web publique en HTTPS (et refuse notamment les adresses locales, IP et URL avec identifiants). Cette validation vérifie le format et la sécurité de base du lien ; elle ne confirme ni l’identité du domaine, ni l’existence, ni l’actualité de la bourse. Une vérification humaine et serveur de la provenance reste obligatoire avant publication.
- **État de l’infrastructure** : aucun backend NEXORA n’est connecté. Il est donc impossible de mettre en place honnêtement une authentification, des rôles organisationnels, une modération ou une publication persistante côté serveur dans cette étape. Ne pas simuler ces garanties dans le frontend.

Ces limites doivent rester visibles jusqu’à l’implémentation et aux tests d’un backend dédié. Les protections du projet restent inchangées : branche `build/nexora-foundation` uniquement, pas de modification de `main`, pas de fusion ni de production, pas de service payant, pas de Lovable et aucune réutilisation de NAKAMA.


## Audit de visibilité publique — 26 décembre 2026 (favoris et associations)

- Le dernier commit de correction des favoris (`230cf1ae37abbae8bd25fc427b541c46ec428d18`) filtre désormais les identifiants enregistrés avec la même liste `verifiedOpportunities` que les autres pages publiques. Un ancien favori local ne peut donc pas faire réapparaître une annonce non vérifiée.
- **Verify NEXORA**, run `52008461122` : succès. **Preview GitHub Pages**, run `52008461215` : succès. Les deux workflows portent sur ce même commit.
- Contrôle croisé : Accueil, Découvrir, rubriques, universités, détail d’annonce, tableau de bord et Favoris reçoivent la liste filtrée `verifiedOpportunities`. La barrière reste fermée car `BACKEND_CONNECTED` vaut `false` ; les exemples fictifs ne sont pas proposés comme opportunités réelles.
- Les associations annonce-organisation par nom exact restent une commodité de maquette. Les structures de démonstration sont explicitement fictives ; ce rapprochement ne constitue ni une preuve d’identité ni un contrôle d’autorisation. Ne pas convertir ce mécanisme en sécurité réelle sans identifiants stables et contrôle de membres côté serveur.
- Aucun backend, compte réel, publication persistante ou service de vérification n'a été ajouté. Aucun SQL n'a été exécuté.

Les règles restent inchangées : branche `build/nexora-foundation` uniquement, aucun changement de `main`, aucune fusion ni production, aucun service payant, aucun travail Lovable et aucune réutilisation de NAKAMA.
