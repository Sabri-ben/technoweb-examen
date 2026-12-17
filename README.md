# MonVoyage

Application web de gestion et de recherche de voyages.

## Fonctionnalités

- Consultation des voyages disponibles
- Consultation des détails d'un voyage
- Ajout, modification et suppression des voyages
- Recherche par destination et pays
- Recherche par dates
- Filtrage par adultes, enfants et chambres

## Technologies

- Next.js
- TypeScript
- Tailwind CSS
- PostgreSQL
- Drizzle ORM
- Docker Compose

## Installation

Installer les dépendances :

    npm ci

Créer le fichier .env à partir de .env.example et
renseigner les variables d'environnement.

## Démarrage avec Docker

    docker compose up -d --build

Application :

    http://localhost:3002

Adminer :

    http://localhost:8081

Les migrations PostgreSQL sont exécutées automatiquement
au démarrage de l'application.

## Vérification du code

    npx prettier --check .
    npx tsc --noEmit
    npm run lint

## Arrêt

    docker compose down

Les données sont conservées dans un volume Docker.
