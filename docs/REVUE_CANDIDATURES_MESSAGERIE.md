# NEXORA — revue ciblée des candidatures et de la messagerie

Date : 26 décembre 2026  
Branche autorisée : `build/nexora-foundation`  
Portée : lecture statique du frontend, du brouillon SQL et de la documentation.  
Statut : **constats de conception uniquement**. Aucun SQL exécuté, aucun backend connecté, aucune donnée réelle consultée.

## Résumé

Le brouillon SQL contient désormais une fonction `public.start_conversation(text)` qui crée une conversation et ses deux appartenances dans une transaction. Certains paragraphes historiques de `PREPARATION_BACKEND.md` et de `AUDIT_SECURITE_SQL.md` qui affirment que cette fonction n'existe pas sont donc dépassés.

Cette présence ne signifie pas que la messagerie est prête : la procédure autorise actuellement un utilisateur authentifié à initier une conversation avec n'importe quel compte possédant un profil, sans preuve de contexte, consentement, blocage ou limitation de fréquence. Le schéma ne contient toujours pas de table de candidatures.

## P0 — Candidatures : modèle et parcours serveur absents

Le brouillon SQL ne contient aucune table `applications`, aucune procédure de soumission et aucune notification persistante liée à une candidature.

Avant toute activation, définir au minimum :
- une candidature liée à une opportunité et à un candidat dont l'identité vient exclusivement de la session serveur ;
- une contrainte d'unicité candidat/opportunité si une seule candidature est permise ;
- une lecture réservée au candidat propriétaire et au gestionnaire autorisé de l'annonce ;
- des transitions d'état contrôlées côté serveur : `submitted`, `under_review`, `accepted`, `rejected`, `withdrawn` ;
- une règle explicite de modification/retrait après soumission ;
- des notifications créées par le serveur et lisibles uniquement par leur destinataire ;
- l'absence de téléphone, e-mail privé et documents personnels dans les vues publiques.

Les états affichés dans le frontend de démonstration ne doivent jamais être présentés comme des candidatures réellement envoyées ou reçues.

## P1 — Démarrage de conversation trop permissif

La fonction `start_conversation(p_recipient_id text)` vérifie l'authentification, l'existence des deux profils et interdit l'auto-conversation. Elle crée ensuite les deux membres. En revanche, elle ne vérifie pas :
- que le destinataire a accepté ou initié le contact ;
- que la demande est liée à une annonce à laquelle les deux personnes ont un rapport autorisé ;
- qu'aucun des deux comptes n'a bloqué l'autre ;
- qu'une conversation active équivalente n'existe pas déjà ;
- que l'expéditeur n'a pas dépassé une limite raisonnable de nouvelles conversations.

Risque : démarchage non sollicité, création répétée de conversations et spam. Avant activation, choisir un modèle produit clair : demande de contact à accepter, ou conversation autorisée uniquement depuis une opportunité pertinente. Ajouter blocage bilatéral, déduplication et limitation de fréquence côté serveur. Ne pas exposer d'INSERT direct sur `conversations` ou `conversation_members`.

## P1 — Contrôles des messages incomplets

La table `messages` limite actuellement la longueur du contenu et la politique RLS vérifie l'appartenance. Il reste à concevoir et tester côté serveur :
- la prévention des numéros de téléphone et coordonnées privées, sans se reposer sur le seul navigateur ;
- les limites de fréquence et la taille totale envoyée par compte ;
- le traitement des comptes bloqués ;
- les règles de modification/suppression et de conservation des messages signalés ;
- les notifications de nouveaux messages, sans divulgation à un tiers ;
- l'anti-usurpation de l'identité de l'expéditeur et les tests de compte non membre.

La détection automatique de numéros ne doit pas être considérée comme parfaite ; prévoir aussi un mécanisme de signalement et une modération adaptée.

## P1 — Lecture publique des profils : privilège SQL à confirmer

Le brouillon définit une policy `profiles_public_read` pour les rôles `anonymous` et `authenticated`, mais le bloc de GRANT visible accorde `SELECT` sur `profiles` seulement à `authenticated`. La policy ne suffit pas si le rôle anonyme n'a pas le privilège de table correspondant.

Décider si les profils publics doivent être consultables sans compte. Si oui, accorder uniquement le privilège nécessaire et vérifier que la vue/API ne révèle que les champs explicitement publics. Sinon, retirer le rôle anonyme de la policy. Tester avec un appel réellement anonyme à la Data API ; ne pas conclure à partir du seul SQL de policy.

## P1 — Contrat d'identité et fournisseur d'authentification

L'en-tête du brouillon mentionne Better Auth et `auth.user_id()` lit le claim JWT `sub`. Cette intégration doit être validée avec le fournisseur réellement choisi : signature JWT, audience, expiration, issuer, mapping du sujet et impossibilité d'usurper `sub`. Aucun backend ni fournisseur NEXORA n'étant actuellement configuré, cette compatibilité n'est pas validée.

## Matrice de tests obligatoire avant activation

| Scénario | Résultat attendu |
| --- | --- |
| Visiteur anonyme | Aucune candidature ni conversation privée |
| Candidat A lit la candidature de B | Refus |
| Annonceur A lit les candidatures d'une annonce de B | Refus |
| Annonceur A lit une candidature à sa propre annonce | Autorisé selon le rôle de gestion |
| Compte ordinaire modifie le statut d'une candidature | Refus |
| A démarre une conversation sans contexte/consentement valide | Refus selon la règle produit retenue |
| A contacte B après blocage dans l'un ou l'autre sens | Refus |
| A crée de nombreuses conversations répétées | Limitation serveur |
| C, non-membre, lit ou écrit dans une conversation A/B | Refus |
| A tente d'usurper l'identité d'expéditeur | Refus |
| Utilisateur anonyme lit un profil public | Autorisé uniquement si le produit le prévoit et si les champs sont filtrés |
| Utilisateur lit les notifications d'un autre | Refus |

## Décision de sécurité actuelle

- `BACKEND_CONNECTED` reste `false`.
- Ne pas exécuter `database/migrations/0001_nexora_schema_draft.sql`.
- Ne créer aucun projet backend, secret ou service payant.
- Ne pas réutiliser les projets Supabase de NAKAMA.
- Ne pas afficher les données de démonstration comme des candidatures, conversations ou annonces réelles.
- Revoir les paragraphes historiques des documents d'audit à la lumière de cette revue avant tout futur branchement.

Cette revue ne constitue pas une validation PostgreSQL, RLS, JWT ou sécurité opérationnelle. Tous les tests doivent être exécutés ultérieurement dans un environnement NEXORA isolé et jetable, après autorisation explicite.
