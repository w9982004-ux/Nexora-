# Administration, modération et organisations — décisions techniques

Statut : **interfaces préparées, aucune fonction réelle**. `BACKEND_CONNECTED = false`.

## Principe de sécurité

- Il n’existe **aucun rôle administrateur dans le navigateur** : pas de drapeau `isAdmin`, pas de
  mot de passe, pas de stockage local. La page `#administration` est un aperçu visible par tous,
  avec un avertissement « Aperçu sans aucun privilège ».
- Chaque bouton (approuver, refuser, classer, suspendre, confirmer ou refuser une vérification)
  ouvre une confirmation, valide le motif, puis **n’exécute rien** : `requestModerationAction()`
  (`src/moderation.js`) renvoie toujours `executed: false`, même si on lui passe
  `backendConnected: true`. La tentative est seulement notée dans l’historique de la session,
  avec la mention « Tentative non exécutée ».
- Le statut de vérification d’une organisation créée dans l’aperçu est **toujours forcé à
  « Non vérifié »** par `validateOrganizationProfile()` ; une valeur envoyée par le formulaire est
  ignorée. La « demande de vérification » est préparée localement et n’est pas transmise.
- Le badge « Vérifié » n’est affiché que si `displayedVerification()` reçoit
  `backendConnected: true` **et** une confirmation serveur (`confirmedBy`). Aujourd’hui, aucun badge
  « Vérifié » ne peut apparaître, sauf dans la légende explicative des statuts.
- Aucun changement de base de données, de SQL, de RLS ni de secret n’a été fait.

## Vérification des annonces et des bourses

- Une annonce de bourse doit fournir un lien HTTPS vers la source officielle de l’organisateur ; le formulaire rejette les liens HTTP et les URL mal formées.
- Ce contrôle de format ne prouve pas l’authenticité du site ni l’existence du financement. Une personne habilitée doit vérifier l’organisateur, la source, les critères, la couverture, la date limite et le canal de candidature avant toute approbation.
- Les annonces soumises restent « En attente » et ne doivent jamais être présentées comme des bourses confirmées. Aucun exemple fictif ne doit être converti en annonce réelle.

## À faire côté serveur avant toute mise en service

1. Table de rôles séparée (jamais dans le profil), vérifiée par le serveur à chaque action.
2. Endpoints de modération décrits par `ModerationService` (`src/services/backendContracts.ts`),
   refusés sans rôle, avec journal d’audit écrit côté serveur.
3. `OrganizationService` : le champ `verification` en lecture seule pour le client ;
   justificatifs dans un stockage privé ; vérification faite par une personne habilitée.
4. Notification au publieur des refus avec motif ; procédure d’appel.

## Données de démonstration (`src/data/demoAdmin.ts`)

Toutes marquées « Exemple fictif » : 7 structures (universités, entreprises, associations,
organisation, établissement de formation) dérivées des annonceurs fictifs, 2 publications en
attente, 1 refusée, 3 signalements, 4 comptes pseudonymes **sans e-mail ni numéro**, 3 entrées
d’historique illustratives. Aucune structure n’est réelle ni « Vérifiée ».

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `src/organizations.js` / `.d.ts` | Types de structures, types de compte, 4 statuts, validation, recherche, publications liées |
| `src/moderation.js` / `.d.ts` | Décisions, motifs, tentatives non exécutées, statistiques |
| `src/components/ConfirmDialog.tsx` | Confirmation accessible (focus piégé, Échap, retour du focus) |
| `src/components/Verification.tsx` | Badge et légende des statuts de vérification |
| `src/pages/AdminPage.tsx` | 8 sections d’administration |
| `src/pages/OrganizationsPage.tsx` | Annuaire, profil public, profil de mon organisation |
