#!/bin/sh

set -e

echo "Migration de la base de donnees..."
node scripts/migrate.mjs

echo "Demarrage de MonVoyage..."
exec node server.js
