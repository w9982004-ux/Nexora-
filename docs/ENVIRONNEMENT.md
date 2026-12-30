# NEXORA — configuration des variables d'environnement

Branche de travail : `build/nexora-foundation`  
Backend prévu : Neon Postgres + Managed Better Auth + Neon Data API.

## Variable frontend prévue

| Variable | Usage | Secret ? |
|---|---|---|
| `VITE_NEON_DATABASE_URL` | URL HTTPS Neon utilisée par `@neon/neon-js` dans Vite | Non, c'est une URL publique d'API |

Le format attendu est une URL HTTPS de base de données Neon, par exemple :

```text
https://ep-example.c-2.us-east-1.aws.neon.tech/neondb
```

Ce format est un exemple documentaire, pas une URL NEXORA fonctionnelle. La vraie valeur sera disponible dans la console Neon après création du projet et activation de la Data API.

## Configuration locale

1. Copier `.env.example` vers `.env.local`.
2. Après création du projet Neon de test, remplacer la valeur vide de `VITE_NEON_DATABASE_URL` par l'URL HTTPS fournie par Neon.
3. Redémarrer le serveur Vite après toute modification du fichier d'environnement.
4. Ne jamais committer `.env.local`.

Pour le moment, garder la variable vide : aucun projet Neon NEXORA n'a encore été créé et aucune URL réelle n'est disponible.

## Validation intégrée

- `src/env.js` lit la variable publique sans faire planter l'application si elle est absente.
- La validation refuse HTTP, les domaines qui ne sont pas Neon, les identifiants intégrés à l'URL, les paramètres de requête et les fragments.
- En cas de valeur invalide, l'URL n'est pas exposée au reste de l'application.
- Les tests associés sont dans `tests/env.test.js` et se lancent avec `npm test`.

Cette validation ne crée pas la base, n'authentifie aucun utilisateur et ne prouve pas qu'une URL Neon existe : elle contrôle seulement la forme de la configuration.

## Sécurité

- Les variables préfixées par `VITE_` sont intégrées au code livré au navigateur. Elles ne doivent donc contenir que des valeurs destinées à être publiques.
- Ne jamais ajouter ici `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, mot de passe PostgreSQL, clé API Neon, secret Better Auth, jeton privé ou clé d'administration.
- Ne jamais placer un secret dans une variable `VITE_*`.
- Les secrets serveur, lorsqu'un composant serveur sera défini et nécessaire, devront être configurés uniquement dans l'environnement serveur correspondant, jamais dans le dépôt.
- Pour les aperçus Vercel, les variables publiques ne seront ajoutées qu'après création du projet de test et validation de l'URL. Ne pas configurer d'environnement Production à cette étape.

## Protection Git

Le fichier `.gitignore` ignore déjà `.env` et les fichiers `.env.*`, tout en autorisant explicitement `.env.example`. Les fichiers locaux contenant des valeurs réelles ne doivent pas apparaître dans les commits.

## État de configuration

- [x] Nom de la variable frontend choisi selon la documentation Neon actuelle.
- [x] Exemple sans valeur secrète préparé.
- [x] Règles de non-commit des fichiers locaux vérifiées dans `.gitignore`.
- [x] Validateur local de l'URL publique ajouté.
- [x] Tests de validation ajoutés.
- [ ] Projet Neon NEXORA de test créé.
- [ ] URL Data API réelle ajoutée à l'environnement local.
- [ ] Variables d'aperçu configurées après validation.
- [ ] Connexion vérifiée par un test réel (étape ultérieure).

Aucune valeur de connexion n'est inventée et aucun secret n'est enregistré dans GitHub.
