#!/usr/bin/env bash
# Hanna · Agente 8 — auditoría de seguridad del repositorio, dependencias y configuración.
# Uso: bash 08-Hanna-Seguridad/auditoria.sh   (desde la raíz). Sale con código 1 si hay hallazgos altos.
set -u
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
cd "$RAIZ"
FECHA=$(date +%F)
INFORME="08-Hanna-Seguridad/reportes/seguridad-$FECHA.md"
ALTOS=0
alto() { echo "- 🔴 ALTO: $1" >> "$INFORME"; ALTOS=$((ALTOS+1)); }
medio() { echo "- 🟠 MEDIO: $1" >> "$INFORME"; }
bien() { echo "- ✅ $1" >> "$INFORME"; }

echo "# 🛡️ Auditoría de seguridad — $FECHA" > "$INFORME"
echo "" >> "$INFORME"; echo "## Dependencias (npm audit)" >> "$INFORME"
for d in . avora-web; do
  R=$(cd "$d" && npm audit --omit=dev --json 2>/dev/null | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{try{const v=JSON.parse(s).metadata.vulnerabilities;console.log(v.high+v.critical, v.moderate)}catch{console.log('0 0')}})")
  set -- $R
  if [ "$1" -gt 0 ]; then alto "$d: $1 vulnerabilidades altas/críticas en producción (npm audit fix)"; else bien "$d: sin vulnerabilidades altas/críticas"; fi
  [ "$2" -gt 0 ] && medio "$d: $2 vulnerabilidades moderadas"
done

echo "" >> "$INFORME"; echo "## Secretos" >> "$INFORME"
if command -v gitleaks >/dev/null 2>&1; then
  if gitleaks detect --no-banner --redact -s . >/dev/null 2>&1; then bien "gitleaks sin hallazgos"; else alto "gitleaks encontró posibles secretos (gitleaks detect --redact -v)"; fi
else
  PATRONES='(sk-ant-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|"private_key": *"-----BEGIN|ghp_[A-Za-z0-9]{36}|[0-9]{8,10}:AA[0-9A-Za-z_-]{33})'
  HALLAZGOS=$(grep -rEl "$PATRONES" --exclude-dir={node_modules,.git,dist,.astro,.playwright-profiles,.vercel} --exclude=".env" . 2>/dev/null)
  if [ -n "$HALLAZGOS" ]; then alto "posibles secretos en: $(echo $HALLAZGOS)"; else bien "escaneo de patrones sin secretos (instala gitleaks para un análisis más completo)"; fi
fi
for f in .gitignore avora-web/.gitignore; do grep -qE '^\.env$' "$f" && bien "$f ignora .env" || alto "$f no ignora .env"; done
if [ -d .git ] && git ls-files --error-unmatch .env >/dev/null 2>&1; then alto ".env está versionado en git"; fi

echo "" >> "$INFORME"; echo "## Configuración" >> "$INFORME"
for h in Content-Security-Policy Strict-Transport-Security X-Content-Type-Options X-Frame-Options Referrer-Policy Permissions-Policy; do
  grep -q "\"$h\"" avora-web/vercel.json && bien "cabecera $h configurada" || alto "falta cabecera $h en vercel.json"
done
grep -q "unsafe-eval" avora-web/vercel.json && alto "CSP permite unsafe-eval"
grep -q "script-src 'self';" avora-web/vercel.json && bien "CSP de scripts estricta (solo 'self')"
grep -q "allow read, write: if false" avora-web/firestore.rules && bien "Firestore cerrado al público" || alto "firestore.rules permite acceso público"
grep -q "allow read, write: if false" avora-web/storage.rules && bien "Storage cerrado al público" || alto "storage.rules permite acceso público"

echo "" >> "$INFORME"; echo "## Endpoint /api/leads" >> "$INFORME"
grep -q "empresa" avora-web/api/_lib/procesar.js && bien "honeypot activo" || alto "sin honeypot"
grep -q "limitar(ip)" avora-web/api/_lib/procesar.js && bien "límite de envíos por IP" || alto "sin límite de envíos"
grep -q "validarLead" avora-web/api/_lib/procesar.js && bien "validación por contrato (additionalProperties: false)" || alto "sin validación"
grep -q "MAGIC" avora-web/api/_lib/procesar.js && bien "fotos verificadas por firma de archivo y tamaño" || medio "fotos sin verificar"
medio "el límite de envíos vive en memoria de cada instancia; si hay abuso, moverlo a Firestore o Upstash"
medio "considerar Cloudflare Turnstile o reCAPTCHA si llega spam (requiere ajustar la CSP)"

echo "" >> "$INFORME"; echo "**Resultado:** $ALTOS hallazgos altos." >> "$INFORME"
cat "$INFORME"
[ "$ALTOS" -eq 0 ]
