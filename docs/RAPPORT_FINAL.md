# NEXORA — Audit final avant mise en ligne

Date : 26 décembre 2026 · Dépôt `w9982004-ux/Nexora-` · Branche `build/nexora-foundation` (ni `main`, ni NAKAMA, ni production touchés).

## Verdict

**NEXORA n’est pas prêt pour la production.** L’interface est complète et testée, mais il n’y a ni authentification réelle, ni base de données connectée, ni envoi de messages, ni modération. Toutes les données sont des démonstrations en mémoire, effacées au rechargement. La version actuelle convient à une **préversion de démonstration** clairement signalée comme telle.

## 1. Les 14 lots examinés

| # | Lot | État |
| --- | --- | --- |
| 1 | Navigation et menus (latéral, mobile, barre du bas, pied de page, retour arrière) | Terminé (interface) |
| 2 | Boutons et formulaires | Terminé (interface) |
| 3 | Publications (11 types, brouillon, soumission, modification, suppression) | Interface terminée, sauvegarde non |
| 4 | Catégories et statuts | Interface terminée, modération non |
| 5 | Recherche et filtres (accents, 26 provinces, villes, établissements, combinaison) | Terminé sur données de démonstration |
| 6 | Profils | Interface terminée, sauvegarde non |
| 7 | Favoris | Interface terminée, sauvegarde non |
| 8 | Notifications | Interface terminée, envoi réel non |
| 9 | Messagerie | Interface terminée, envoi réel non |
| 10 | Parcours utilisateurs (inscription, connexion, mot de passe, candidature) | Interface terminée, authentification non |
| 11 | Interfaces d’administration | **Non commencé** |
| 12 | Profils organisationnels | **Non commencé** (seul un champ « Organisation » existe dans les annonces) |
| 13 | Affichage et accessibilité | Terminé |
| 14 | Qualité technique et préparation à la mise en ligne | Terminé côté interface ; dépendances backend ouvertes |

## 2. Corrections de cet audit

- Contraste insuffisant (WCAG AA) sur environ 50 couleurs de texte gris, violet, vert, orange et beige : corrigé. Plus aucune violation axe-core.
- Textes de 9 à 10 px : portés à 11 px minimum.
- Fiche détaillée : débordement horizontal de 15 px sur tablette portrait et 5 px sur tablette paysage. La fiche passe sur une colonne sous 1100 px.
- Adresse inconnue : affichait l’accueil sans rien dire. Nouvelle page « Erreur 404 » avec retour à l’accueil et accès à l’aide.
- Fiche introuvable : pas de titre principal (h1). Corrigé avec le même écran d’état.
- Liens du pied de page (30 px) et liens « Tout voir » ou « Créer » du tableau de bord (18 px) : zones tactiles agrandies.
- Champ de recherche (21 px de haut) : 40 px.
- Mode maintenance préparé : `VITE_NEXORA_MAINTENANCE=true npx vite build` produit un site qui n’affiche qu’un écran de maintenance (message personnalisable avec `VITE_NEXORA_MAINTENANCE_MESSAGE`).
- Métadonnées : Open Graph (titre, description, langue `fr_CD`) et `noindex, nofollow` pour que les moteurs n’indexent pas une préversion aux contenus fictifs.

## 3. Fichiers modifiés

`index.html`, `src/App.tsx`, `src/main.tsx`, `src/components/ui.tsx`, `src/styles.css`, `src/siteStatus.js`, `src/siteStatus.d.ts`, `src/vite-env.d.ts`, `tests/siteStatus.test.js`, `docs/RAPPORT_FINAL.md`.

## 4. Tests réellement exécutés

| Test | Résultat |
| --- | --- |
| Tests unitaires `npm test` | 119 / 119 |
| `npx tsc --noEmit` | 0 erreur |
| `npm run build` et build Pages `--base=/Nexora-/` | Réussis, aucun avertissement |
| `npm audit` | 0 vulnérabilité |
| Audit d’affichage : 22 adresses × 6 écrans (320, 360, 393, 768, 1024, 1280 px) | 132 contrôles : aucun débordement, un seul h1 par page, aucune erreur ni avertissement console, aucun lien externe |
| Accessibilité axe-core (WCAG 2 A et AA), 360 et 1280 px | 0 violation après correction (44 violations de contraste avant) |
| Tests fonctionnels (Android 360, tablette 768, ordinateur 1280) | 80 / 80 : menus, pied de page, retour arrière, 404, recherche sans accents, 26 provinces, filtres combinés et réinitialisation, favoris, 11 types d’annonce, profil et refus du numéro, notifications, tableau de bord, contact |
| Parcours (mêmes écrans) | 64 / 64 : connexion, inscription, mot de passe oublié, focus et Échap des fenêtres, messagerie, blocage, signalement, candidature, annonce expirée, modification et suppression |
| Build en mode maintenance | Écran de maintenance seul, application non chargée |

Les scripts de navigateur des missions 1 à 4 ont été perdus avec l’ancien environnement de test. Ceux de cet audit ont été réécrits et couvrent les mêmes parcours.

## 5. Problèmes restants

- Uniquement des données fictives ; rien n’est enregistré durablement.
- Les pages Conditions et Confidentialité sont des projets : elles doivent être validées par un juriste (droit de la RDC, données personnelles) et compléter l’éditeur, l’adresse et le contact officiels.
- Aucune adresse de contact réelle : le formulaire de contact n’envoie rien.
- Pas d’image de partage (`og:image`), pas d’adresse canonique ni de sitemap tant qu’aucun domaine définitif n’existe.
- Pas de fichier de verrouillage des dépendances (`package-lock.json`) dans le dépôt.
- Administration et profils organisationnels absents.

## 6. Dépendances backend

Détail dans `docs/PREPARATION_BACKEND.md` et `src/services/backendContracts.ts`. Le backend retenu sous réserve dans `docs/DECISION_BACKEND.md` (Neon) n’est ni créé ni relié. Le schéma `database/migrations/0001_nexora_schema_draft.sql` reste un brouillon non appliqué.

- Authentification (inscription, connexion, session, réinitialisation par e-mail).
- Base de données : profils, annonces, favoris, notifications, conversations, signalements, blocages.
- Règles d’accès par utilisateur (Row-Level Security) et validation serveur de chaque formulaire.
- Modération : statuts Publié / Refusé, traitement des signalements, expiration automatique.
- Messagerie réelle et états envoyé / reçu / lu.
- Envoi d’e-mails (réinitialisation, contact, notifications), avec consentement.
- Administration (modérateurs, rôles) et comptes d’organisation vérifiés.

## 7. Recommandations avant lancement

1. Créer le backend après validation, appliquer le schéma et tester les règles d’accès avec plusieurs comptes.
2. Brancher les services un par un sur les contrats existants, en gardant les messages « démonstration » tant qu’un service n’est pas réel.
3. Construire l’administration (modération des annonces et des signalements) avant d’ouvrir la publication au public.
4. Définir les profils organisationnels et leur vérification, pour limiter les fausses offres.
5. Faire valider les pages légales et publier une adresse de contact officielle.
6. Remplacer les données fictives par de vraies annonces vérifiées, ou afficher un état vide.
7. Choisir le domaine, puis retirer `noindex`, ajouter l’adresse canonique, le sitemap et l’image de partage.
8. Ajouter un fichier de verrouillage des dépendances et des tests de navigateur dans la CI.
9. Faire un test avec de vrais utilisateurs sur des téléphones Android d’entrée de gamme et une connexion lente.
