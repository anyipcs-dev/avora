#!/usr/bin/env bash
# Gertrudis · Agente 7 — despliegue de avora-web en Vercel.
# Requisitos del dueño: `npm i -g vercel` y `vercel login`.
# Uso: bash 07-Gertrudis-Nube/desplegar-vercel.sh          → preview
#      bash 07-Gertrudis-Nube/desplegar-vercel.sh --prod   → producción (solo con aprobación del dueño)
set -euo pipefail
cd "$(dirname "$0")/../avora-web"
command -v vercel >/dev/null || { echo "Falta Vercel CLI: npm i -g vercel"; exit 1; }
vercel whoami >/dev/null 2>&1 || { echo "Falta que el dueño ejecute: vercel login"; exit 1; }
npm run build
[ -d .vercel ] || vercel link --yes --project somosavora
echo "Variables necesarias en Vercel (se agregan con: vercel env add NOMBRE production):"
echo "  PUBLIC_WHATSAPP_NUMBER, FIREBASE_PROJECT_ID, FIREBASE_STORAGE_BUCKET, FIREBASE_SERVICE_ACCOUNT_JSON"
if [ "${1:-}" = "--prod" ]; then vercel deploy --prod; else vercel deploy; fi
