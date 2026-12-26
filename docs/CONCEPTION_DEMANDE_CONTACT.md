# NEXORA — conception du contact avec consentement obligatoire

Date : 26 décembre 2026  
Branche : `build/nexora-foundation`  
Statut : conception documentaire uniquement. Aucun SQL exécuté, aucune fonction backend activée.

## Décision produit

Un clic sur « Contacter » ou « Postuler » ne doit pas ouvrir immédiatement une conversation réelle. Il prépare une demande de contact contextualisée que le destinataire peut accepter ou refuser.

- Le demandeur voit « Demande envoyée — en attente » uniquement après confirmation serveur.
- Le destinataire peut accepter, refuser ou signaler la demande.
- Une conversation réelle n'est créée qu'après acceptation, dans une transaction serveur.
- Le demandeur peut annuler sa demande tant qu'elle est en attente.
- Le refus ne révèle pas au demandeur des informations privées sur le destinataire.
- Les exemples de l'interface actuelle restent des démonstrations locales et ne doivent pas être mélangés à ce futur flux réel.

## Données à prévoir

### `contact_requests`

Champs conceptuels :
- `id` : identifiant UUID généré par le serveur ;
- `sender_id` : compte demandeur issu exclusivement de la session authentifiée ;
- `recipient_id` : compte destinataire ;
- `opportunity_id` : annonce concernée, obligatoire pour une demande liée à une annonce et vérifiée côté serveur ;
- `message` : texte court validé côté serveur, sans coordonnées privées ;
- `status` : `pending`, `accepted`, `declined`, `cancelled`, `expired` ;
- `created_at`, `updated_at`, `responded_at` : horodatages serveur ;
- `conversation_id` : renseigné uniquement après acceptation.

Contraintes :
- Interdire l'auto-demande.
- Interdire le demandeur et destinataire identiques.
- Garantir qu'une même demande ne peut être acceptée deux fois.
- Empêcher les demandes en attente dupliquées pour le même couple et le même contexte.
- Définir une durée d'expiration et un nettoyage contrôlé des demandes périmées.
- Ne jamais accepter `sender_id`, `status`, `responded_at` ou `conversation_id` comme valeurs faisant autorité depuis le navigateur.

### `user_blocks`

Champs conceptuels :
- `blocker_id` : compte qui bloque, issu de la session ;
- `blocked_id` : compte bloqué ;
- `created_at` : horodatage serveur.

Une contrainte unique sur le couple bloqueur/bloqué est nécessaire. Un blocage dans un seul sens suffit à empêcher une nouvelle demande et l'envoi de messages entre les deux comptes. L'interface ne doit pas divulguer à l'autre compte la raison ni les détails internes du blocage.

## Opérations serveur attendues

1. `create_contact_request(opportunity_id, recipient_id, message)`
   - exige une session valide ;
   - déduit le demandeur de la session, jamais du corps de requête ;
   - vérifie l'existence et l'état de l'annonce, le destinataire autorisé et le lien avec l'annonce ;
   - refuse les blocages dans l'un ou l'autre sens ;
   - applique les limites de fréquence et la déduplication ;
   - crée une demande `pending` et une notification privée au destinataire.

2. `respond_contact_request(request_id, decision)`
   - seul le destinataire de la demande peut répondre ;
   - décision limitée à `accepted` ou `declined` ;
   - verrouille la demande et vérifie qu'elle est toujours `pending` et non expirée ;
   - en cas d'acceptation, crée la conversation et les deux appartenances dans la même transaction ;
   - en cas de refus, ne crée aucune conversation ;
   - enregistre une notification privée au demandeur sans exposer de données privées.

3. `cancel_contact_request(request_id)`
   - seul le demandeur peut annuler une demande encore `pending` ;
   - l'annulation est atomique et ne peut pas annuler une demande déjà acceptée.

4. `set_user_block(blocked_id)` / `remove_user_block(blocked_id)`
   - identité du bloqueur issue de la session ;
   - après blocage, refuser les nouvelles demandes et les messages dans les conversations concernées ;
   - définir séparément si une conversation existante est masquée, verrouillée ou conservée pour signalement.

## Règles RLS et privilèges

- Le demandeur peut lire ses propres demandes ; le destinataire peut lire les demandes qui lui sont adressées.
- Seules les fonctions serveur modifient les statuts, les horodatages de réponse et le lien de conversation.
- Aucun INSERT/UPDATE direct par les rôles client sur les champs de décision.
- Les blocs sont lisibles uniquement par leur propriétaire ; aucune lecture publique.
- Les notifications ne sont lisibles que par leur destinataire.
- Les messages restent accessibles uniquement aux membres de la conversation.
- Le rôle anonyme ne peut ni créer ni lire des demandes, blocs, conversations ou notifications.
- Les fonctions privilégiées doivent avoir un propriétaire contrôlé, un `search_path` sûr, des EXECUTE minimaux et des tests d'accès croisés.

## Limitation du spam

La limite doit être imposée côté serveur, pas par un compteur JavaScript ou localStorage. Définir les seuils après tests de charge et observation du comportement réel. Prévoir :
- une limite de demandes nouvelles par compte et fenêtre de temps ;
- un délai avant de pouvoir renvoyer une demande refusée ou expirée ;
- une limite par destinataire pour réduire le harcèlement ;
- des réponses génériques qui ne permettent pas d'énumérer les comptes ;
- une piste d'audit minimale pour les décisions et les abus, avec accès réservé.

Aucun seuil chiffré n'est fixé dans cette note : il doit être choisi et testé avant l'implémentation.

## Tests obligatoires

| Test | Résultat attendu |
| --- | --- |
| Visiteur anonyme crée une demande | Refus |
| A crée une demande valide vers B | Demande en attente, pas de conversation |
| A tente d'usurper `sender_id` de C | Refus / identité ignorée |
| A crée une demande sans contexte autorisé | Refus |
| A ou B a bloqué l'autre | Demande refusée |
| A répète la même demande en attente | Pas de doublon |
| C accepte une demande adressée à B | Refus |
| B accepte deux fois la même demande | Une seule conversation |
| B refuse la demande | Aucune conversation créée |
| A annule après acceptation | Refus |
| C lit les demandes de A ou B | Refus |
| Un membre bloqué tente d'écrire | Refus côté serveur |
| Compte dépasse les limites | Refus temporaire côté serveur |

## Relation avec les candidatures

Une candidature à un emploi, stage ou programme ne doit pas être réduite à une simple conversation. Le modèle `applications` doit rester séparé :
- le candidat soumet une candidature structurée à une annonce vérifiée ;
- le serveur confirme la réception et attribue un statut ;
- le candidat et les gestionnaires autorisés de l'annonce lisent la candidature selon leurs droits ;
- une conversation peut être proposée séparément, selon les règles de consentement ;
- aucun statut « envoyée », « reçue », « acceptée » ou « refusée » n'est affiché sans enregistrement serveur.

## État et garde-fous

- Cette note ne modifie pas la migration SQL existante.
- La fonction actuelle `start_conversation(text)` reste trop permissive et ne doit pas être appelée par un parcours réel.
- `BACKEND_CONNECTED` reste `false`.
- Ne pas créer de projet Supabase, ne pas exécuter de SQL et ne pas ajouter de secret sans autorisation explicite.
- Ne pas réutiliser les ressources Supabase de NAKAMA.
- Ne pas présenter les conversations ou candidatures de démonstration comme des échanges réels.
