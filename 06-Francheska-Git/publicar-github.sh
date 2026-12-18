#!/usr/bin/env bash
# Francheska · Agente 6 — versiona el proyecto y lo sube a un repositorio PRIVADO de GitHub.
# Requisitos (los hace el dueño una vez): instalar GitHub CLI (winget install GitHub.cli) y ejecutar `gh auth login`.
set -euo pipefail
cd "$(dirname "$0")/.."
REPO="${1:-avora-equipo}"
bash 08-Hanna-Seguridad/auditoria.sh >/dev/null || { echo "⛔ Hanna encontró hallazgos altos. No se sube nada."; exit 1; }
command -v gh >/dev/null || { echo "Falta GitHub CLI: winget install GitHub.cli"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Falta que el dueño ejecute: gh auth login"; exit 1; }
[ -d .git ] || { git init -b main; }
git add -A
git diff --cached --name-only | grep -E '(^|/)\.env$' && { echo "⛔ .env está en el área de preparación"; exit 1; }
git commit -m "${2:-Equipo agéntico AVORA: SDD, agentes, memoria, web y sala de café}" || true
if ! git remote get-url origin >/dev/null 2>&1; then gh repo create "$REPO" --private --source . --remote origin --push; else git push -u origin HEAD; fi
gh repo view --json url -q .url
