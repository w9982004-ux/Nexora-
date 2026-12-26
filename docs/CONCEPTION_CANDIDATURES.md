# Conception sécurisée des candidatures NEXORA

> Document de conception uniquement. Il ne crée aucune table, ne lance aucune migration et ne connecte aucun backend. `BACKEND_CONNECTED` reste `false`.

## 1. Séparer candidature et demande de contact

Une candidature est une démarche formelle vers une opportunité. Elle est distincte d'une demande de contact :
- une demande de contact sert à demander l'autorisation d'échanger ;
- une candidature transmet officiellement une demande pour un emploi, stage, programme ou financement ;
- ouvrir une conversation ne crée jamais une candidature ;
- une candidature ne doit jamais être annoncée comme envoyée si le serveur ne l'a pas réellement enregistrée.

## 2. Modèle conceptuel

Entité `applications` :
- `id` : identifiant généré par le serveur ;
- `opportunity_id` : opportunité visée ;
- `applicant_id` : identité issue de la session authentifiée, jamais du formulaire ;
- `motivation` : texte facultatif ou requis selon le type d'opportunité, avec longueur maximale côté serveur ;
- `status` : statut contrôlé exclusivement par le serveur ;
- `created_at`, `updated_at`, `submitted_at` : horodatages serveur ;
- `decided_by`, `decided_at` : auteur autorisé et date de décision ;
- `withdrawn_at` : date de retrait éventuelle.

Aucun numéro de téléphone, adresse e-mail privée, pièce d'identité ou CV n'est nécessaire dans la première version. Ne collecter aucune donnée supplémentaire sans besoin produit justifié et information claire à l'utilisateur.

## 3. Statuts et transitions

Statuts proposés :
- `submitted` : candidature reçue par le serveur ;
- `under_review` : examen commencé ;
- `accepted` : décision positive enregistrée par un responsable autorisé ;
- `rejected` : décision négative enregistrée par un responsable autorisé ;
- `withdrawn` : retrait demandé par le candidat.

Transitions :
- après dépôt valide : `submitted` ;
- organisation autorisée : `submitted → under_review` ;
- organisation autorisée : `submitted|under_review → accepted|rejected` ;
- candidat propriétaire : `submitted|under_review → withdrawn` ;
- aucune réactivation ou modification directe du statut par le navigateur ;
- une décision finale n'est pas modifiable sans procédure administrative auditée.

Le candidat ne peut jamais s'attribuer `accepted`, `under_review` ou `rejected`. Le statut affiché doit provenir d'une réponse serveur authentifiée. En mode démonstration, afficher explicitement « exemple — aucune candidature transmise ».

## 4. Conditions de dépôt

L'opération serveur `submit_application` doit vérifier atomiquement :
1. session authentifiée valide ;
2. profil candidat existant et utilisable ;
3. opportunité existante, publiée, vérifiée et non expirée ;
4. date limite contrôlée côté serveur avec fuseau cohérent pour la RDC ;
5. organisation propriétaire toujours autorisée à recevoir les candidatures ;
6. absence de doublon selon la règle produit ;
7. contenu conforme aux limites et règles de sécurité.

Une seule candidature par candidat et par opportunité est la règle initiale la plus simple. Après retrait, la règle par défaut est de ne pas autoriser un nouveau dépôt automatique : une éventuelle nouvelle candidature exige une décision produit explicite et une règle serveur claire.

Le dépôt, la création de l'événement d'audit et la création des notifications doivent être transactionnels : soit tout est enregistré, soit rien ne l'est.

## 5. Autorisations et confidentialité

- Le candidat lit uniquement ses propres candidatures.
- Les responsables d'une organisation ne lisent que les candidatures liées à leurs opportunités et à leur rôle actif vérifié.
- Les autres candidats, organisations, visiteurs anonymes et utilisateurs non autorisés n'ont aucun accès.
- L'identité du candidat provient de la session serveur ; les identifiants envoyés par le client ne font jamais autorité.
- Le client ne peut pas modifier le propriétaire, l'opportunité, les dates serveur ou les décisions.
- Le profil privé reste privé ; une candidature ne rend pas automatiquement le profil public.
- Les données de candidature ne doivent pas être exposées dans les pages publiques, les moteurs de recherche ou les journaux techniques.

## 6. Opérations serveur à prévoir

- `submit_application(opportunity_id, motivation)` : créer et confirmer le dépôt.
- `withdraw_application(application_id)` : retrait par le candidat propriétaire.
- `set_application_status(application_id, next_status, reason)` : décision d'un responsable autorisé, avec motif.
- `list_my_applications()` : espace candidat.
- `list_opportunity_applications(opportunity_id)` : espace organisation autorisé.

Toutes les opérations doivent vérifier l'authentification, l'autorisation, les limites de fréquence et les transitions autorisées côté serveur. Le contrôle d'interface seul ne suffit pas.

## 7. Journal d'audit et notifications

Chaque dépôt, retrait et décision produit un événement d'audit append-only contenant au minimum :
- type d'événement et identifiant de candidature ;
- acteur authentifié et rôle vérifié ;
- ancien et nouveau statut ;
- motif requis pour les décisions ;
- horodatage serveur.

Les utilisateurs ordinaires ne peuvent ni modifier ni supprimer ces événements. L'événement est écrit dans la même transaction que le changement d'état.

Les notifications sont générées côté serveur, privées à leur destinataire, et ne révèlent pas les données de candidature à un tiers. Aucun SMS, e-mail ou push ne doit être annoncé tant que le canal n'est pas réellement configuré.

## 8. Frais et prévention des arnaques

- Aucun frais NEXORA pour déposer une candidature.
- NEXORA ne garantit ni admission, ni emploi, ni attribution d'une bourse.
- Ne jamais demander un paiement pour « réserver » une place ou accélérer une décision.
- Une opportunité non vérifiée, expirée ou en attente ne peut pas recevoir de candidature.
- Les sources officielles et les dates limites doivent rester visibles.
- Toute demande de paiement suspecte doit pouvoir être signalée.

## 9. Tests de sécurité obligatoires avant activation

- visiteur anonyme tentant de déposer ou lire une candidature ;
- candidat A tentant de lire ou modifier la candidature de B ;
- candidat falsifiant `applicant_id`, `status`, `submitted_at` ou `decided_by` ;
- responsable d'une organisation tentant de lire les candidatures d'une autre ;
- organisation dont l'accès a été retiré ;
- opportunité brouillon, en attente, rejetée, non vérifiée ou expirée ;
- dépôt après la date limite et changement de date pendant le dépôt ;
- doublon simultané depuis deux appareils ;
- retrait puis tentative de redépôt ;
- transitions de statut interdites et décisions sans motif ;
- notification lue par un autre compte ;
- fuite de téléphone, e-mail ou données privées dans les réponses et journaux ;
- transaction interrompue entre dépôt, audit et notification ;
- limites de fréquence et tentatives automatisées.

## 10. État réel actuel

- Backend non connecté : `BACKEND_CONNECTED=false`.
- Aucune table `applications` créée.
- Aucune migration exécutée.
- Aucun vrai dépôt, retrait, décision ou notification n'est possible pour le moment.
- Les éléments visibles en démonstration doivent rester étiquetés comme fictifs et locaux.
- L'activation future exige un backend choisi et autorisé, des migrations revues, des tests RLS multi-comptes et des tests de bout en bout.

## 11. Critère de sortie

La fonctionnalité ne peut être déclarée prête que lorsque les contrôles serveur, les autorisations multi-rôles, le journal d'audit, les notifications privées et les tests négatifs ci-dessus passent dans un environnement de test isolé. La présente conception ne constitue pas une activation.
