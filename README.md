# NEXORA

NEXORA est une plateforme d'opportunités destinée aux étudiants et aux jeunes en République démocratique du Congo (RDC).

## Première base de l'application

Cette branche contient le premier socle visuel de NEXORA :
- tableau de bord d'accueil responsive ;
- navigation principale ;
- recherche par mot-clé ;
- filtres Emploi / Université ;
- premières cartes d'opportunités de démonstration ;
- favoris interactifs ;
- première fenêtre de publication (interface préparatoire).

## Démarrer en local

Prérequis : Node.js 20 ou version compatible.

```bash
npm install
npm run dev
```

Pour vérifier la compilation :

```bash
npm run build
```

## État actuel

**Prototype d'interface — données fictives de démonstration.**

L'authentification, la base de données, les profils réels, la messagerie, les notifications, la modération, la vérification des annonces et les intégrations de sécurité ne sont pas encore connectés. Aucune annonce affichée dans cette première version ne doit être considérée comme une offre réelle.

## Principes produit

- Périmètre géographique : RDC.
- Catégories principales : emploi / offres et université.
- Découverte organisée selon la localisation et, à terme, l'université de l'utilisateur.
- Profil simple, sans CV compliqué.
- Messagerie interne sans exposition des numéros de téléphone.
- Protection des utilisateurs, signalement et vérification avant lancement.
