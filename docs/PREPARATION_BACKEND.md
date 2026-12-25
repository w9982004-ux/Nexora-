# NEXORA — fonctions de démonstration et dépendances backend

Aucun backend n’est connecté. Toutes les données ci-dessous vivent en mémoire dans le navigateur et disparaissent au rechargement. L’interface le dit à chaque fois. Les contrats attendus sont décrits dans `src/services/backendContracts.ts` (`BACKEND_CONNECTED = false`).

| Parcours | Fonction de démonstration | Ce qui manque côté backend |
| --- | --- | --- |
| Inscription | `validateRegister` (`src/authForms.js`), `AccountDialog` | Création de compte, hachage du mot de passe, confirmation de l’e-mail, limitation des tentatives |
| Connexion | `validateLogin` | Session sécurisée (cookie HttpOnly ou jeton), déconnexion |
| Mot de passe oublié | `validateResetRequest` | Envoi d’un lien à usage unique et durée limitée, réponse identique que l’adresse existe ou non |
| Profil | `validateSimpleProfile`, `publicProfileView` | Table des profils, règles d’accès par visibilité (public, membres, privé), aucune coordonnée exposée |
| Publication, modification, suppression | `validatePublication`, `src/localPublications.js` | Table des annonces, propriétaire seul autorisé à modifier ou supprimer, revalidation serveur |
| Statuts | `src/publicationStatus.js` | Modération réelle (Publié / Refusé), expiration automatique |
| Candidature, demande de contact, réponse | `openConversation` (contexte d’annonce), `addOwnMessage` | Transmission réelle à l’annonceur, réponses, consentement |
| Messagerie | `src/messaging.js` | Stockage des messages, temps réel, états envoyé / reçu / lu (non affichés tant qu’ils n’existent pas) |
| Blocage | `setBlocked` | Blocage appliqué côté serveur dans les deux sens |
| Signalement | `reportConversation` | File de modération, traitement et suivi |
| Favoris | `src/favorites.js` | Table utilisateur × annonce avec contrainte d’unicité |
| Notifications | `src/notifications.js` | Création serveur (réponses, messages, statuts, alertes), éventuellement push ou e-mail avec consentement |
| Activité récente | `src/activity.js` | Journal par utilisateur |

## Règles de sécurité à conserver

- Les numéros de téléphone restent refusés ou masqués, aussi côté serveur.
- Toutes les validations du navigateur sont refaites côté serveur.
- Les règles d’accès sont définies par utilisateur pour les profils, annonces, messages, favoris et notifications.
- Les mots de passe ne transitent qu’en HTTPS et ne sont jamais stockés en clair.
