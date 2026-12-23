# Vérification continue de NEXORA

Dernière vérification consignée : 23 décembre 2026.

## Référence contrôlée

- Dépôt : `w9982004-ux/Nexora-`
- Branche de travail : `build/nexora-foundation`
- Commit contrôlé : `75a9bbe7ae01e1e3f91b2c9158467d3946be1245`
- Workflow : `Verify NEXORA`
- Exécution GitHub Actions : `51439602516`
- Résultat observé : terminé avec succès.

## Contrôles exécutés par le workflow

Le fichier `.github/workflows/verify.yml` lance, dans cet ordre :

1. Installation des dépendances avec `npm install`.
2. Tests automatisés avec `npm test` (module natif Node `node:test`).
3. Vérification TypeScript et compilation Vite avec `npm run build`.

Le succès du workflow confirme que ces commandes ont réussi pour le commit contrôlé. Il ne remplace pas des essais manuels dans un navigateur.

## Limites connues

- Aucun fichier de verrouillage (`package-lock.json`, `pnpm-lock.yaml` ou `yarn.lock`) n'est présent à ce stade.
- Les tests actuels portent sur la logique locale de démonstration ; ils ne valident pas une authentification réelle, une base de données, les droits serveur ou les parcours complets dans un navigateur.
- Les comptes, favoris et messages de démonstration ne doivent pas être présentés comme des services backend opérationnels.
- Le backend Lovable doit être confirmé dans l'interface Lovable avant toute configuration ou migration.

## Règles de sécurité du projet

- Continuer le travail uniquement sur `build/nexora-foundation`.
- Ne pas modifier ni fusionner `main` sans autorisation explicite.
- Ne pas activer de service payant ni lancer de migration backend sans validation préalable.
- Conserver un profil court : aucun CV ni document obligatoire pour commencer.
- Garder la consultation publique des annonces sans inscription.

## Prochaine action technique

Générer un véritable `package-lock.json` depuis un environnement Node/npm capable d'installer les dépendances, puis remplacer `npm install` par `npm ci` dans le workflow seulement après avoir vérifié une installation propre et le succès des tests et du build.
