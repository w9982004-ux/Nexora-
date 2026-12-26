# Plan de finalisation NEXORA

Date de mise à jour : 26 décembre 2026

## État général

NEXORA dispose d'un frontend de démonstration et de documents de conception/sécurité. Le contrôle automatique et l'aperçu GitHub Pages ont réussi sur le commit `78d334240e8c2df020b402dda2f7dd4b8ee4daf5`. Cela ne signifie pas que les fonctions nécessitant un serveur sont opérationnelles.

Garde-fous maintenus :
- branche autorisée : `build/nexora-foundation` uniquement ;
- `main` non modifiée, aucune fusion et aucune mise en production ;
- aucun service payant, aucun travail Lovable ;
- aucun backend créé ou connecté, aucune migration SQL exécutée ;
- `BACKEND_CONNECTED=false` ;
- aucune réutilisation de l'infrastructure NAKAMA.

## Liste de ce qu'il reste à faire

### A. Vérification du frontend et de l'expérience utilisateur
- [ ] Parcourir l'aperçu sur un petit écran Android et sur ordinateur.
- [ ] Vérifier menus, navigation, formulaires, filtres, recherche, pages de détail et retours arrière.
- [ ] Vérifier les états vides, erreurs, chargements et confirmations.
- [ ] Vérifier que chaque exemple fictif est clairement étiqueté et qu'aucune action locale n'est présentée comme envoyée au serveur.
- [ ] Vérifier les filtres Kinshasa / autres provinces, les regroupements par université et localisation, et les catégories emploi / études / opportunités.
- [ ] Corriger les défauts d'accessibilité au clavier, focus, dialogues et petits écrans découverts lors de cette revue.

### B. Authentification et comptes — backend requis
- [ ] Choisir et autoriser explicitement un backend et un fournisseur d'authentification adaptés au budget.
- [ ] Valider les jetons côté serveur (signature, issuer, audience, expiration et identité).
- [ ] Créer inscription, connexion, déconnexion, récupération de compte et gestion de session.
- [ ] Définir les rôles candidat, organisation et modérateur sans auto-attribution par le client.
- [ ] Tester les accès avec plusieurs comptes et un visiteur anonyme.

### C. Organisations et annonces — backend requis
- [ ] Créer des identifiants stables d'organisation et des relations de membres autorisés.
- [ ] Mettre en place une vérification réelle des organisations et des justificatifs en stockage privé.
- [ ] Autoriser la publication uniquement par un membre habilité de l'organisation concernée.
- [ ] Faire vérifier humainement l'existence, la source, les critères et les dates de chaque opportunité.
- [ ] Implémenter les états brouillon, en attente, publiée, rejetée et expirée côté serveur.
- [ ] Empêcher qu'une annonce non vérifiée, expirée ou sans statut explicite apparaisse dans l'annuaire.
- [ ] Tester les permissions et les changements de rôle.

### D. Candidatures — conception faite, implémentation à faire
- [ ] Revoir `docs/CONCEPTION_CANDIDATURES.md`.
- [ ] Créer la table et les opérations serveur seulement après autorisation du backend.
- [ ] Déposer une candidature uniquement pour une opportunité publiée, vérifiée et non expirée.
- [ ] Enregistrer l'identité depuis la session serveur, pas depuis le formulaire.
- [ ] Mettre en place les statuts contrôlés côté serveur, le retrait et les décisions organisationnelles.
- [ ] Restreindre la lecture au candidat et aux responsables autorisés de l'organisation.
- [ ] Ajouter audit append-only et notifications privées.
- [ ] Tester doublons, dépôts simultanés, transitions interdites et accès croisés.

### E. Messagerie, demandes de contact et notifications — conception partielle, backend requis
- [ ] Implémenter les demandes de contact avec acceptation explicite du destinataire avant création de la conversation.
- [ ] Ajouter et tester blocage, signalement, traitement des signalements et prévention du spam.
- [ ] Vérifier les règles d'appartenance et de lecture/écriture pour chaque conversation.
- [ ] Exécuter les tests concurrents de création de conversation et de limite de messages du brouillon SQL.
- [ ] Créer les notifications persistantes, privées et produites côté serveur.
- [ ] Garder les coordonnées privées ; ne pas exposer de numéro de téléphone dans la messagerie.
- [ ] Clarifier la conservation, l'anonymisation et la suppression des contenus signalés.

### F. Sécurité base de données — brouillon présent, validation réelle à faire
- [ ] Revoir intégralement `database/migrations/0001_nexora_schema_draft.sql` avant toute exécution.
- [ ] Résoudre les incohérences de politiques/grants, notamment la visibilité des profils anonymes.
- [ ] Définir la politique de suppression des annonces/messages signalés et corriger les effets des clés étrangères sur la contrainte XOR.
- [ ] Vérifier RLS, FORCE RLS si approprié, grants, fonctions SECURITY DEFINER et search_path.
- [ ] Vérifier la configuration JWT et les rôles du fournisseur d'authentification.
- [ ] Tester les accès anonymes, multi-comptes, rôles organisationnels et modérateurs.
- [ ] Tester l'atomicité des décisions de modération et de leur journal d'audit immuable.
- [ ] Exécuter les tests de concurrence, limites de fréquence, accès croisés et échecs transactionnels dans un environnement de test isolé.
- [ ] Ne jamais exécuter ce brouillon sur une base de production.

### G. Tests finaux et préparation au lancement
- [ ] Faire passer tests unitaires, TypeScript, build et tests de bout en bout.
- [ ] Faire un audit de confidentialité et de sécurité avant d'activer les fonctions réelles.
- [ ] Vérifier sauvegardes, restauration, journalisation sans fuite de données et procédure de réponse aux signalements.
- [ ] Vérifier les sources officielles et les règles anti-fraude pour les bourses et opportunités.
- [ ] Faire une recette fonctionnelle avec comptes de test et données fictives clairement séparées.
- [ ] Obtenir une autorisation explicite avant toute connexion backend, migration, domaine, fusion ou mise en production.

## Conditions qui empêchent actuellement de déclarer NEXORA « opérationnel »

1. Aucun backend NEXORA n'est connecté.
2. L'authentification et les comptes réels ne sont pas activés.
3. Les annonces et organisations ne sont pas vérifiées/persistées réellement.
4. Les candidatures ne sont pas transmises.
5. La messagerie et les notifications ne transmettent rien au serveur.
6. Le brouillon SQL n'a pas été validé par exécution dans une base isolée.

## Règle de communication

Tant que le backend n'est pas connecté et testé, employer les termes « aperçu », « maquette » ou « démonstration ». Ne jamais annoncer une candidature envoyée, une organisation vérifiée, une bourse confirmée ou un message transmis sur la seule base du frontend.

