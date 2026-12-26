# NEXORA — revue statique du schéma SQL

Date : 25 décembre 2026
Branche : `build/nexora-foundation`
Fichier examiné : `database/migrations/0001_nexora_schema_draft.sql`

## Portée et limites

Revue du texte SQL uniquement. Le script n'a pas été exécuté : aucun backend NEXORA isolé n'est connecté. Cette revue ne constitue donc ni un test PostgreSQL/Neon, ni une validation effective des politiques RLS.

## Points positifs observés

- RLS est activé sur les huit tables.
- Les privilèges SQL sont limités par table et par rôle.
- Les favoris sont limités au propriétaire.
- Les annonces publiques sont lisibles uniquement lorsqu'elles sont publiées.
- La création d'annonce est limitée au statut `pending` ; le propriétaire ne peut pas la publier par son propre UPDATE.
- Les profils ne sont publiquement lisibles que si `is_public = true`.
- L'insertion directe dans `conversation_members` n'est pas accordée : cela évite l'auto-ajout arbitraire à une conversation.

## Écarts avec le plan technique

Le plan `docs/PLAN_TECHNIQUE.md` décrit une cible plus complète que le brouillon SQL actuel. Les éléments suivants ne sont pas encore représentés dans la migration :

- `applications` : candidatures aux annonces ;
- `notifications` : notifications persistantes ;
- `institution_memberships` : rattachements et vérification des membres d'un établissement ;
- rattachement explicite d'une annonce à un établissement, si cette fonction est confirmée dans le produit ;
- états plus détaillés de vérification, de modération et de candidature.

Ces éléments ne doivent pas être ajoutés à l'aveugle : définir d'abord les parcours exacts, les champs nécessaires, la durée de conservation et les règles RLS. Le modèle SQL actuel est un socle minimal, pas la couverture complète des fonctionnalités prévues.

## Blocages avant branchement de l'application

### P0 — Conversations inutilisables tant que l'invitation serveur n'existe pas

Le créateur peut insérer une ligne dans `conversations`, mais aucun INSERT direct n'est accordé sur `conversation_members`. Les règles de lecture et d'envoi de messages exigent pourtant une appartenance à cette table. C'est une bonne barrière de sécurité, mais le parcours est volontairement incomplet.

À faire dans un backend isolé : créer une procédure serveur d'invitation qui vérifie l'identité du créateur, l'existence de la conversation, le destinataire authentifié/autorisé et empêche les ajouts arbitraires. Tester ensuite deux comptes distincts. Ne pas réintroduire un INSERT direct ouvert aux utilisateurs.

### P1 — Horodatage de mise à jour non automatisé

Les colonnes `updated_at` de `profiles` et `opportunities` reçoivent une valeur initiale, mais le script ne définit aucun trigger pour les actualiser lors d'un UPDATE. Ajouter un trigger contrôlé côté base ou gérer explicitement cette valeur côté serveur, puis le tester.

### P1 — Index à prévoir pour les filtres et relations

Le script ne définit pas d'index dédiés aux recherches fréquentes par statut, type, province, ville, date limite, ni aux recherches de messages par conversation et date. Les clés primaires et contraintes uniques créent certains index, mais pas tous ceux nécessaires aux écrans de recherche et de messagerie. Déterminer les index à partir des requêtes réelles et de mesures, avant une montée en charge.

### P1 — Procédure de modération absente

Aucun rôle ou mécanisme serveur de modération n'est défini pour passer une annonce de `pending` à `published` ou `rejected`. Ne pas accorder cette capacité aux utilisateurs ordinaires. Définir une identité de service ou une procédure serveur avec contrôle strict, puis tester les permissions.

### P2 — Script non garanti relançable

Les tables utilisent `IF NOT EXISTS`, mais les créations de politiques n'ont pas de garde contre les doublons. Une seconde exécution complète peut donc échouer sur les politiques déjà créées. Prévoir une stratégie de migration versionnée plutôt que de relancer ce brouillon tel quel.

## Tests obligatoires dans une base de test dédiée

1. Requêtes anonymes : seuls établissements vérifiés et annonces publiées visibles ; aucun profil privé.
2. Deux comptes A et B : chacun ne lit/modifie que son profil privé et ses favoris.
3. Annonces : A ne peut ni publier ni modifier les annonces de B ; un mécanisme de modération autorisé peut traiter une annonce.
4. Conversations : A ne peut lire ni écrire dans une conversation dont il n'est pas membre ; B ne peut pas s'ajouter lui-même.
5. Signalements : un compte ne peut relire que ses propres signalements.
6. Vérifier les privilèges SQL effectifs, les politiques RLS, les fonctions JWT et les avertissements de l'outil d'analyse du fournisseur.

## Conclusion

Le brouillon contient de bonnes protections de base, mais il n'est pas prêt à être exécuté en production ni à être branché à l'interface. Les conversations et la modération restent bloquées par conception jusqu'à l'ajout de procédures serveur sûres. Les tables de candidatures, notifications et rattachements institutionnels restent à concevoir. Aucune modification du schéma ni aucune migration n'a été effectuée pendant cette revue.


## Correctif statique — portée des politiques de lecture des messages

Une revue complémentaire du brouillon a identifié une référence de colonne non qualifiée dans les deux sous-requêtes RLS de `messages`. Dans ces sous-requêtes, `conversation_id` pouvait être résolu sur la table interne `conversation_members` au lieu de la ligne externe de `messages`, rendant le test d'appartenance tautologique.

Le brouillon a été corrigé en qualifiant explicitement la colonne externe : `messages.conversation_id`. Le contrôle compare maintenant l'appartenance au salon exact du message.

**Limite importante :** ce correctif est une correction statique du fichier SQL uniquement. Il n'a pas été exécuté sur PostgreSQL/Neon et ne prouve pas que le moteur RLS, les rôles ou les claims JWT sont correctement configurés. Avant tout branchement, il faut exécuter des tests négatifs avec deux comptes : un membre doit lire les messages de sa conversation, tandis qu'un compte non membre ne doit lire ni les messages ni les métadonnées de cette conversation.

Le blocage P0 relatif à l'invitation sécurisée des membres reste présent. Aucun INSERT direct sur `conversation_members` ne doit être accordé aux utilisateurs ordinaires.

## Correctif statique — horodatage et index

Le brouillon SQL ajoute maintenant une fonction de trigger `public.set_updated_at()` avec un `search_path` fixé à `pg_catalog`, puis des triggers `BEFORE UPDATE` sur `profiles` et `opportunities`. Les colonnes `updated_at` sont ainsi actualisées par la base lors des modifications, au lieu de dépendre du client.

Des index initiaux sont également ajoutés pour les filtres d'opportunités (statut, province, ville, type), les dates limites, le propriétaire d'une annonce, les messages par conversation/date, les appartenances par utilisateur et les signalements par auteur. Ils devront être confirmés avec les requêtes réelles et les plans `EXPLAIN` ; ils ne remplacent pas une mesure de charge.

## P0 — preuve de provenance des annonces absente du schéma

Le modèle `opportunities` ne contient actuellement aucun champ de source documentaire ni aucune preuve de vérification serveur. Le statut `published` suffit à rendre une annonce publique. La règle RLS empêche un utilisateur ordinaire de se publier lui-même, mais le brouillon ne définit pas encore le processus qui garantit qu'un modérateur ne publie qu'une offre authentique, actuelle et traçable.

Avant de connecter les annonces réelles, définir une piste d'audit de vérification (URL source, date de contrôle, identité serveur du vérificateur, décision et historique), avec écriture réservée à un service/modérateur autorisé. Les utilisateurs ne doivent jamais pouvoir écrire eux-mêmes les attributs de vérification. Une URL HTTPS ou un champ booléen déclaré par l'auteur ne constitue pas une preuve d'authenticité. Tant que ce mécanisme n'existe pas, conserver la publication réelle bloquée et ne pas présenter les données de démonstration comme des offres confirmées.

**Limite de validation :** les triggers et index sont ajoutés au fichier de migration uniquement. Aucun SQL n'a été exécuté sur PostgreSQL/Neon ; la syntaxe, les privilèges effectifs, les performances et les politiques doivent encore être testés dans une base NEXORA isolée.

## Revue complémentaire — expiration et preuve de vérification

### P0 — La lecture publique ne filtre pas les annonces expirées

La politique `opportunities_published_read` autorise actuellement la lecture dès que `status = 'published'`. Elle ne vérifie pas `deadline`. Une annonce publiée dont la date limite est passée pourrait donc rester lisible par les visiteurs via la Data API, même si l'interface la masque.

Avant tout branchement, la règle publique doit exclure les annonces expirées, avec une convention explicite pour les annonces sans date limite. La date doit être évaluée côté base/serveur, pas seulement par le navigateur. Tester une annonce expirée, une annonce valable aujourd'hui, une annonce future et une annonce sans échéance.

### P0 — Les champs de preuve de vérification manquent au schéma

Le contrôle frontend de confiance attend un marqueur de vérification émis par le serveur, un horodatage et une source HTTPS. La table `opportunities` du brouillon ne contient actuellement ni `source_url`, ni `verification_status`, ni `verified_by`, ni `verified_at`. Le schéma ne peut donc pas représenter la preuve attendue par le parcours de publication publique.

Définir ces champs et leurs transitions côté serveur avant l'intégration. Un utilisateur ordinaire ne doit jamais pouvoir définir ou modifier le statut vérifié, l'identité du vérificateur ou l'horodatage. Une URL HTTPS n'est qu'un indice : la vérification humaine de l'organisateur et de l'offre doit être journalisée. Tester les tentatives de falsification avec deux comptes ordinaires.

### Conséquence

Le brouillon SQL reste une base de discussion et ne doit pas être exécuté ni connecté à l'interface en l'état. Les politiques RLS doivent être retestées sur une base NEXORA jetable après correction, avec accès anonyme et deux comptes distincts.

### P1 — Un signalement peut viser une ressource non accessible au déclarant

La politique `reports_owner_insert` vérifie que `reporter_id` correspond à l'utilisateur connecté, mais elle ne vérifie pas que le message signalé appartient à une conversation dont ce déclarant est membre. Un utilisateur pourrait donc tenter de signaler un identifiant de message qu'il n'est pas autorisé à consulter. Le signalement resterait privé, mais la cible ne serait pas validée.

La future procédure serveur doit vérifier l'accès du déclarant à la cible, confirmer que le message ou l'annonce existe et enregistrer une référence cohérente. La file de modération doit rester inaccessible aux utilisateurs ordinaires et être consultable uniquement par un rôle serveur autorisé. Tester les signalements avec un message d'une conversation tierce.

## Correctifs statiques complémentaires — expiration et signalements

La politique publique `opportunities_published_read` filtre maintenant les annonces dont la date limite est dépassée. Une annonce sans date limite reste visible si elle est publiée ; cette convention devra être confirmée avec les règles produit. Le contrôle est effectué côté base avec `current_date`, et non uniquement dans l'interface.

Le brouillon impose désormais qu'un signalement cible exactement une annonce ou exactement un message. Lorsqu'il vise une annonce, celle-ci doit être publiée et non expirée. Lorsqu'il vise un message, le déclarant doit être membre de la conversation correspondante. La lecture des signalements reste privée. La file de traitement des signalements et les droits de modération ne sont toujours pas définis.

**Correction de syntaxe :** le corps de la fonction `set_updated_at()` utilise maintenant une chaîne SQL entre apostrophes simples, afin d'éviter toute altération des délimiteurs dollar lors de l'écriture du fichier. La fonction doit toujours être validée sur la version PostgreSQL cible.

**Tests à ajouter dans la base isolée :** annonces expirées/valides/sans échéance ; signalement d'une annonce publique ; rejet d'une annonce non publique ; signalement d'un message d'une conversation membre ; rejet d'un message d'une conversation tierce ; rejet d'un signalement contenant deux cibles ou aucune cible.

Ces changements restent des modifications du brouillon. Ils ne sont pas considérés comme validés par PostgreSQL tant qu'une base de test NEXORA isolée n'existe pas et que les tests RLS ne sont pas exécutés.


## Mise à jour de cohérence — 26 décembre 2026

Une comparaison ligne par ligne avec la migration actuelle corrige plusieurs constats historiques de ce rapport. Les constats ci-dessous prévalent sur les paragraphes plus anciens lorsqu'ils se contredisent.

- **Horodatage updated_at : corrigé dans le brouillon.** La migration contient maintenant la fonction public.set_updated_at() et les triggers profiles_set_updated_at et opportunities_set_updated_at. Ce point n'est plus une absence dans le fichier ; il reste à tester sur le moteur PostgreSQL cible.
- **Index de recherche et messagerie : ajoutés dans le brouillon.** Les index initiaux sont présents pour les filtres d'opportunités, les échéances, le propriétaire, les messages par conversation/date, les membres par utilisateur et les signalements par auteur. Leur pertinence devra être confirmée avec les requêtes et des plans EXPLAIN.
- **Expiration publique : déjà filtrée dans la politique actuelle.** opportunities_published_read exige maintenant status = 'published' et (deadline IS NULL ou deadline >= current_date). Le constat antérieur indiquant que cette politique ignorait entièrement la date limite est donc dépassé. La convention actuelle rend les annonces sans échéance publiques si elles sont publiées.
- **Point de vigilance restant sur l'expiration (P1).** current_date dépend du fuseau horaire de la session/base. Pour une plateforme RDC, il faut fixer explicitement la règle métier au jour civil Africa/Kinshasa et la tester autour du changement de date, plutôt que dépendre du fuseau par défaut du serveur.

### Blocages toujours présents

Les points suivants ne sont pas corrigés par cette mise à jour documentaire : procédure sécurisée d'invitation des membres, rôle/procédure serveur de modération, preuve de vérification des annonces, validation de la cible des signalements, tables de candidatures/notifications/rattachements institutionnels et stratégie de migration versionnée.

**Aucune migration n'a été exécutée.** Cette mise à jour ne change ni le schéma SQL ni le comportement de l'application ; elle rend seulement l'audit cohérent avec le contenu actuel du brouillon.


### P1 — Cohérence de la cible d'un signalement

La contrainte `reports_has_target` exige qu'au moins une cible (`opportunity_id` ou `message_id`) soit renseignée, mais elle autorise les deux simultanément. Le modèle devrait définir explicitement si un signalement vise exactement une ressource ou peut en viser plusieurs. Si le parcours produit prévoit une seule cible, remplacer la règle par une contrainte XOR (`num_nonnulls(opportunity_id, message_id) = 1`) et valider la cible dans la procédure serveur.

Les deux clés étrangères utilisent `ON DELETE SET NULL`, alors que la contrainte exige qu'au moins une cible reste renseignée. La suppression de la dernière ressource ciblée peut donc faire échouer la suppression de cette ressource à cause de la contrainte du signalement. Décider d'une règle de conservation : conserver une référence historique non bloquante (par exemple un identifiant/instantané sans FK), anonymiser le signalement, ou supprimer explicitement le signalement selon une politique documentée. Tester la suppression d'une annonce et d'un message signalés.

**État :** constat statique sur le brouillon uniquement. Aucune contrainte ni donnée n'a été modifiée ou exécutée.


## Correctif statique — preuve de vérification et privilèges des annonces (26 décembre 2026)

La table `opportunities` contient maintenant `source_url`, `verification_status`, `verified_by` et `verified_at`. Le statut `verified` exige une source et une trace d'identité/horodatage de vérification.

La lecture publique exige désormais simultanément :
- `status = 'published'` ;
- `verification_status = 'verified'` ;
- une source, un vérificateur et un horodatage non nuls ;
- une échéance absente ou non dépassée.

Les utilisateurs ordinaires ne disposent plus de privilèges globaux INSERT/UPDATE sur `opportunities`. Des privilèges par colonne les autorisent à soumettre et corriger uniquement les champs éditoriaux, la source déclarée comprise. Ils ne peuvent pas écrire `status`, `created_by`, `verification_status`, `verified_by` ou `verified_at`. Les valeurs d'identité et d'état reposent donc sur les valeurs par défaut de la base et les mécanismes de confiance à venir.

**Blocage volontaire :** aucun rôle modérateur ni processus serveur de vérification/publication n'est encore défini. Il n'existe donc toujours aucun parcours autorisé pour passer une annonce en état vérifié et publié. Ne pas contourner cette barrière en donnant aux utilisateurs ordinaires des droits supplémentaires. Concevoir ensuite une procédure serveur dédiée, journalisée, avec contrôle d'accès explicite et tests d'abus.

**Validation :** modification statique du fichier de migration uniquement. Le SQL n'a pas été exécuté sur PostgreSQL/Neon ; les privilèges par colonne, la politique RLS, les valeurs par défaut et les transitions doivent être testés dans une base NEXORA isolée avant toute connexion de l'application.


## Correctif statique — procédure de modération des annonces (26 décembre 2026)

Le brouillon comprend maintenant une table privée `moderator_accounts` et une fonction `moderate_opportunity(uuid, text)` en `SECURITY DEFINER`.

Garde-fous écrits dans le brouillon :
- seuls les comptes explicitement inscrits et actifs dans `moderator_accounts` peuvent traiter une annonce ;
- aucun droit applicatif direct de lecture/écriture n'est accordé sur cette table ; le provisionnement des modérateurs doit être effectué par l'administrateur de la base ;
- la fonction accepte uniquement les décisions `publish` et `reject`, refuse une valeur nulle, et ne traite que les annonces encore `pending` ;
- une publication exige une URL HTTPS déclarée ; la fonction enregistre l'identité authentifiée du modérateur et l'horodatage côté base ;
- l'exécution est retirée à `PUBLIC` et au rôle anonyme, puis accordée au rôle authentifié ; l'autorisation est revérifiée dans la fonction.

**Limite métier majeure :** la présence d'une URL HTTPS ne prouve pas qu'une bourse ou une offre est authentique. Le modérateur doit ouvrir la source, vérifier l'organisateur, les conditions, les dates et la cohérence de l'annonce avant d'appeler la fonction. La procédure ne fait pas elle-même de vérification externe et ne constitue pas une preuve automatique.

**Validation obligatoire :** fonction `SECURITY DEFINER`, propriétaire effectif, privilèges EXECUTE, RLS et rôle `auth.user_id()` à vérifier sur une base isolée. Tester au minimum : utilisateur ordinaire, modérateur actif, modérateur désactivé, décision nulle/invalide, annonce inexistante, annonce déjà traitée, URL absente/non HTTPS, publication et rejet. Vérifier aussi qu'un appelant ne peut pas usurper le claim d'identité. Aucune exécution PostgreSQL/Neon ni test réel n'a été effectué.


## Réconciliation finale avec le brouillon SQL courant — 26 décembre 2026

Cette section prévaut sur les constats historiques antérieurs lorsqu'ils décrivent un état désormais corrigé dans le fichier `database/migrations/0001_nexora_schema_draft.sql`.

- **Cible des signalements : corrigée dans le brouillon.** La contrainte actuelle est `reports_exactly_one_target` et impose exactement une cible, annonce ou message. Le constat historique décrivant `reports_has_target` comme autorisant les deux cibles est dépassé pour la version actuelle du fichier.
- **Contrôle de la cible à l'insertion : renforcé dans le brouillon.** Pour une annonce, la politique vérifie qu'elle est publiée et non expirée ; la visibilité RLS de l'annonce ajoute les exigences de vérification et de preuve. Pour un message, elle vérifie l'appartenance du déclarant à la conversation correspondante. Ces règles restent à tester réellement avec deux comptes.
- **Suppression d'une ressource signalée : risque toujours présent.** Les deux clés étrangères utilisent `ON DELETE SET NULL`, tandis que la contrainte XOR exige qu'une cible reste renseignée. Supprimer la cible d'un signalement peut donc faire échouer la suppression de la ressource. Définir une stratégie de conservation, d'anonymisation ou de suppression coordonnée avant migration.
- **Modération des annonces : procédure présente dans le brouillon.** `moderator_accounts` et `moderate_opportunity(uuid, text)` existent. La fonction `SECURITY DEFINER` vérifie l'identité authentifiée et l'activité du modérateur, limite les décisions à `publish`/`reject`, verrouille une annonce en attente et renseigne les champs de vérification côté base. Le privilège d'exécution est retiré à `PUBLIC` et à `anonymous`, puis accordé à `authenticated` avec contrôle interne du rôle.
- **Limite de la procédure de modération :** le contrôle `^https://` vérifie seulement le schéma de l'URL. Il ne confirme ni le domaine, ni l'identité de l'organisateur, ni l'existence et l'actualité de l'offre. La vérification humaine préalable reste obligatoire ; le rôle, le propriétaire effectif de la fonction, les privilèges et les claims doivent être testés dans une base jetable.
- **Invitation des membres : toujours bloquée.** Le brouillon n'inclut toujours pas de procédure transactionnelle d'invitation qui crée la conversation et ajoute les membres autorisés. Ne pas accorder d'INSERT direct sur `conversation_members` aux utilisateurs ordinaires.

**Portée de validation :** cette réconciliation porte uniquement sur la lecture statique du fichier. Aucun SQL n'a été exécuté ; aucun test PostgreSQL/Neon, test RLS, test de rôle ou test de suppression n'a été réalisé. Ne pas connecter l'application ni passer `BACKEND_CONNECTED` à `true` sur cette seule base.


## Correctifs statiques — conversations et signalements (26 décembre 2026)

La migration de brouillon a été renforcée sur quatre points :

- **Création des conversations :** les INSERT directs sur `conversations` ne sont plus accordés aux utilisateurs. La fonction `start_conversation(text)`, en `SECURITY DEFINER` avec `search_path` fixé, vérifie l'identité JWT, refuse un destinataire vide ou identique à l'expéditeur, exige un profil pour les deux personnes, puis crée la conversation et ses deux appartenances dans une seule transaction. L'exécution est retirée à `PUBLIC` et au rôle anonyme et accordée à `authenticated`. Aucun INSERT direct sur `conversation_members` n'est ajouté.
- **Messages :** l'insertion est désormais accordée uniquement sur les colonnes `conversation_id` et `content`. L'identité de l'expéditeur et l'horodatage proviennent des valeurs par défaut de la base ; la politique RLS continue d'exiger que l'expéditeur soit membre de la conversation.
- **Signalements :** l'insertion est limitée aux colonnes `opportunity_id`, `message_id` et `reason`. Le déclarant, l'identifiant et la date sont définis par la base. Pour une annonce, la politique exige maintenant aussi les marqueurs de vérification et la source, en plus de l'état publié et de la date valide.
- **Conservation des cibles signalées :** les deux clés étrangères passent de `ON DELETE SET NULL` à `ON DELETE RESTRICT`. Une annonce ou un message ciblé par un signalement ne peut donc pas être supprimé tant que le signalement existe. Il faudra prévoir une politique d'archivage/anonymisation si la suppression est requise.

### Limites et tests encore nécessaires

La fonction `start_conversation` empêche l'ajout arbitraire de membres, mais ne prévient pas encore la création répétée de conversations entre les mêmes deux comptes ni le spam de demandes. Une règle produit de blocage, de limitation de fréquence et de détection des conversations existantes reste à concevoir côté serveur.

Tester dans une base jetable : création avec deux profils ; refus sans profil expéditeur ou destinataire ; refus d'auto-conversation ; impossibilité d'insérer directement un salon ou un membre ; lecture et envoi par les deux membres ; refus pour un tiers ; insertion d'un message avec tentative d'usurpation de `sender_id` ; signalement d'une annonce non vérifiée ; signalement d'un message d'une conversation tierce ; suppression refusée d'une ressource encore ciblée.

**Validation :** ces changements sont uniquement dans le fichier de migration et cette documentation. Aucun SQL n'a été exécuté sur PostgreSQL/Neon, aucun rôle effectif n'a été testé et aucun backend NEXORA n'est connecté. Ne pas activer le backend ni considérer ces contrôles comme validés avant les tests réels.


## P1 — Journal d'audit des décisions de modération absent du brouillon SQL courant

La fonction `public.moderate_opportunity(uuid, text)` modifie l'état de l'annonce et renseigne `verified_by` / `verified_at`, mais le schéma SQL courant ne contient pas de table append-only dédiée retraçant les décisions de modération. Il ne conserve donc pas, dans un historique indépendant, la décision, le motif, la cible, l'état précédent et le nouvel état, ni une trace permettant de reconstituer une suite d'actions si le modèle évolue.

Avant d'utiliser cette fonction sur des annonces réelles, ajouter une table de journal de modération accessible en écriture uniquement par les procédures serveur autorisées et en lecture limitée aux personnes habilitées. L'enregistrement du changement d'état et celui de l'événement d'audit doivent être atomiques dans la même transaction. Le journal devrait inclure au minimum l'identifiant de l'annonce, l'acteur authentifié, la décision, un motif, l'horodatage serveur et les états avant/après. Les utilisateurs ordinaires ne doivent pouvoir ni insérer, ni modifier, ni supprimer ces événements.

La fonction actuelle ne reçoit pas de motif et ne produit pas d'événement d'audit indépendant. Les champs `verified_by` et `verified_at` sur l'annonce ne remplacent pas un historique immuable. Ne pas considérer la modération comme prête pour des annonces réelles tant que ce journal et ses tests ne sont pas ajoutés.

**Tests requis dans une base NEXORA isolée :** utilisateur ordinaire refusé ; modérateur actif autorisé ; modérateur désactivé refusé ; motif obligatoire ; échec d'insertion du journal entraînant l'annulation de la modification de l'annonce ; impossibilité pour un compte ordinaire de modifier/supprimer le journal ; cohérence des états avant/après et de l'identité serveur.

**Portée :** constat statique du brouillon uniquement. Aucun SQL exécuté, aucune base connectée et aucune donnée modifiée.


## Correctif frontend — compatibilité avec l'identité réelle du modérateur (26 décembre 2026)

La fonction `src/opportunityTrust.js` exige toujours que la source de données soit explicitement marquée comme provenant du backend connecté, que l'annonce porte le statut `verified`, qu'une date valide soit fournie et qu'une source HTTPS publique soit présente.

Le contrôle de l'identité de vérification a été aligné sur la migration SQL : `verified_by` contient l'identifiant authentifié du modérateur, et non la chaîne fixe `serveur`. Le frontend accepte maintenant un identifiant de vérificateur non vide, sous réserve du contrôle `backendConnected === true`. Le futur adaptateur devra mapper explicitement les champs SQL `verification_status`, `verified_by`, `verified_at` et `source_url` vers les propriétés frontend correspondantes et ne devra activer ce marqueur que pour des données effectivement lues depuis le backend protégé.

Des tests natifs couvrent l'identifiant du modérateur, l'absence de connexion backend, les métadonnées manquantes, les dates invalides et les URL non publiques.

**Limite importante :** le dépôt ne contient toujours pas d'adaptateur backend connecté. L'interface ne doit donc pas activer `backendConnected` sur la seule base d'une variable locale ou d'un champ fourni par un formulaire. Ce correctif aligne le contrat de données ; il ne rend pas les annonces de démonstration réelles et ne permet pas encore de publier des annonces vérifiées.


## Complément — protections de la messagerie (26 décembre 2026)

Deux protections ont été ajoutées au brouillon SQL :

- **Conversations privées en double :** `start_conversation` prend un verrou transactionnel par paire de comptes, recherche une conversation existante avec exactement ces deux membres et la réutilise. Cela évite les doublons, y compris lorsque les deux comptes lancent la création presque simultanément.
- **Limitation d'envoi :** le déclencheur `messages_rate_limit_before_insert` limite chaque compte à 10 messages par fenêtre d'une minute côté base. Le compteur est mis à jour de manière atomique et la table de compteur n'est pas accessible aux rôles applicatifs.

### Vérifications encore obligatoires

Ces protections sont uniquement écrites dans le fichier de migration ; elles ne sont pas exécutées. Avant connexion de l'interface, tester dans une base NEXORA isolée :

1. Deux appels simultanés à `start_conversation` pour la même paire doivent retourner le même identifiant.
2. Deux conversations distinctes doivent rester possibles pour des paires différentes.
3. Un compte ne doit pas pouvoir envoyer un message avec le `sender_id` d'un autre compte.
4. Le 11e message dans une fenêtre d'une minute doit être refusé ; l'envoi doit redevenir possible après expiration de la fenêtre.
5. Deux envois simultanés proches de la limite ne doivent pas dépasser le plafond.
6. Un compte non membre ne doit ni lire ni envoyer de message dans la conversation.

**Limite :** aucune base NEXORA isolée n'est connectée à ce dépôt. Le SQL n'a pas été exécuté et n'est donc pas validé par PostgreSQL/Neon. Le branchement du backend et les tests réels restent bloquants.


## Rectification des constats historiques — état au 26 décembre 2026

Les passages antérieurs qui indiquent que la création transactionnelle des conversations ou la prévention des doublons/spams sont absentes décrivent l'état du schéma à la date de leur rédaction. Ils sont désormais dépassés par les correctifs ajoutés plus haut :

- La fonction `start_conversation(text)` crée les deux appartenances de manière transactionnelle ; elle réutilise maintenant la conversation existante de la même paire et sérialise les appels concurrents.
- Le déclencheur `messages_rate_limit_before_insert` ajoute un plafond serveur de 10 messages par minute et par compte.
- Ces protections ne sont **pas validées en exécution** : les tests PostgreSQL/Neon avec comptes distincts et appels concurrents restent obligatoires.
- Le blocage relatif au journal d'audit indépendant des décisions de modération demeure ouvert. La procédure de publication ne doit pas être considérée prête pour de vraies annonces tant que ce journal et ses tests ne sont pas ajoutés.


## Complément — journal d'audit des décisions de modération (26 décembre 2026)

Le brouillon SQL inclut maintenant `moderation_audit_log`, une table réservée au propriétaire de la base, et la procédure `moderate_opportunity(uuid, text, text)` exige un motif de 5 à 1000 caractères. La modification de l'annonce et l'insertion de l'événement d'audit ont lieu dans la même transaction : si l'une échoue, les deux sont annulées. L'événement conserve l'annonce, le modérateur authentifié, la décision, le motif, l'état précédent, le nouvel état et l'horodatage serveur.

Ce correctif statique remplace le constat antérieur indiquant que le journal indépendant était absent du fichier. Il reste à vérifier en base isolée que les rôles applicatifs ne peuvent ni lire ni modifier le journal, que le modérateur peut publier/rejeter avec motif, et qu'une erreur annule également l'événement d'audit. La source HTTPS doit toujours être contrôlée humainement : elle n'est pas une preuve d'authenticité à elle seule.
