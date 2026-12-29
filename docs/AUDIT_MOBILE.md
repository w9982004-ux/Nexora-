# Audit statique de l'interface mobile NEXORA

Date : 26 décembre 2026  
Branche examinée : `build/nexora-foundation`  
Base de l'audit : code source du commit `1fae581a13d578ae096314a36f6adda16c92969a`

## Périmètre et limite

Cet audit est une revue statique du code React/CSS. Aucun appareil physique, émulateur ou navigateur mobile automatisé n'a été exécuté dans cette étape. Les points ci-dessous distinguent donc les mécanismes présents, les risques à tester et les corrections qui nécessitent une validation visuelle.

## Mécanismes déjà présents

- Le menu latéral est masqué sous 760 px puis affiché avec la classe `.sidebar-open`.
- Le bouton du menu expose `aria-expanded` et `aria-controls`.
- Un voile mobile ferme le menu lorsqu'on le touche.
- Le menu ferme après sélection d'une page et avec la touche Échap.
- Le code de navigation gère le déplacement du focus et le verrouillage du défilement pendant l'ouverture du menu.
- Une barre de navigation inférieure apparaît sur mobile ; le contenu reçoit un espace inférieur supplémentaire.
- Les formulaires de publication passent en une colonne sur petit écran ; les champs ont une taille de police de 16 px sous 520 px pour limiter le zoom automatique des navigateurs mobiles.
- Les boîtes de dialogue disposent d'une hauteur maximale et d'un défilement interne ; la publication utilise aussi les propriétés de défilement tactile.
- Les listes d'opportunités, filtres géographiques, fiches détaillées, messagerie et grilles universitaires ont des règles responsive dédiées.
- Une règle respecte la préférence système de réduction des animations.

## Points à valider sur un vrai petit écran

1. **Hauteur visible du navigateur** : plusieurs zones utilisent encore `vh`. Vérifier l'ouverture du clavier Android et les barres d'adresse qui changent de hauteur.
2. **Barre de navigation inférieure** : vérifier que le dernier bouton et le dernier élément de page restent accessibles avec les zones système Android/iOS. Contrôler les espacements `safe-area-inset-bottom`.
3. **Menu latéral** : vérifier le retour du focus après fermeture, l'accès au bouton de fermeture et l'absence de défilement de la page derrière le menu.
4. **Formulaire de publication** : tester clavier ouvert, dernier champ, erreurs de validation et boutons d'action sur 320–390 px.
5. **Filtres** : vérifier que les sélecteurs de province/ville et les filtres avancés ne provoquent aucun débordement horizontal.
6. **Messagerie** : tester la liste puis le chat, les boutons bloquer/signaler, la zone de saisie et le défilement du fil avec le clavier ouvert.
7. **Fiches et organisations** : contrôler les titres longs, badges, actions et descriptions sur 320 px.
8. **Accessibilité tactile** : vérifier la taille et l'espacement réels des cibles tactiles, ainsi que le contraste et les focus visibles.

## Matrice de recette manuelle recommandée

| Largeur | Parcours à tester |
| --- | --- |
| 320 px | accueil, filtres, menu, publication |
| 360 px | détail d'annonce, organisations, profil |
| 390 px | messagerie, favoris, tableau de bord |
| 768 px | transition entre navigation mobile et bureau |
| 1024 px | filtres et fiches en tablette |

Pour chaque largeur : vérifier l'absence de défilement horizontal global, les contrôles accessibles, les libellés non tronqués et le fonctionnement du clavier.

## Décision

Aucune correction visuelle ne doit être déclarée validée sans exécution sur navigateur mobile. Les mécanismes responsive et d'accessibilité listés plus haut sont confirmés dans le code ; les points de recette restent ouverts.

## Vérification navigateur — 29 décembre 2026

Une vérification complémentaire de l'aperçu local a été réalisée avec Chromium/Playwright :

- à 320 px, la largeur du document reste égale à celle de la fenêtre ; aucun débordement horizontal global ;
- à 1280 px, même résultat ;
- à 320 px, le menu s'ouvre avec `aria-expanded=true` et bloque le défilement de fond ;
- la touche Échap ferme le menu, rétablit `aria-expanded=false` et rend le défilement de fond ;
- aucune erreur ni aucun avertissement dans la console pendant ce parcours.

Cette vérification couvre l'accueil et le menu sur deux largeurs uniquement. Elle ne remplace pas la matrice complète, un essai sur appareil Android/iOS, ni la validation de tous les formulaires et parcours.

## Garde-fous

- Audit limité à NEXORA et à la branche `build/nexora-foundation`.
- Aucun changement sur `main`, aucune fusion et aucun déploiement de production.
- Aucun backend, aucune migration SQL, aucun secret et aucune dépense.
- Aucun travail envoyé à Lovable.
- Les données et interactions locales restent des démonstrations, pas des opérations réelles.
