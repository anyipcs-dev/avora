# 🛡️ Auditoría de seguridad — 2026-12-18

## Dependencias (npm audit)
- ✅ .: sin vulnerabilidades altas/críticas
- ✅ avora-web: sin vulnerabilidades altas/críticas
- 🟠 MEDIO: avora-web: 4 vulnerabilidades moderadas

## Secretos
- ✅ escaneo de patrones sin secretos (instala gitleaks para un análisis más completo)
- ✅ .gitignore ignora .env
- ✅ avora-web/.gitignore ignora .env

## Configuración
- ✅ cabecera Content-Security-Policy configurada
- ✅ cabecera Strict-Transport-Security configurada
- ✅ cabecera X-Content-Type-Options configurada
- ✅ cabecera X-Frame-Options configurada
- ✅ cabecera Referrer-Policy configurada
- ✅ cabecera Permissions-Policy configurada
- ✅ CSP de scripts estricta (solo 'self')
- ✅ Firestore cerrado al público
- ✅ Storage cerrado al público

## Endpoint /api/leads
- ✅ honeypot activo
- ✅ límite de envíos por IP
- ✅ validación por contrato (additionalProperties: false)
- ✅ fotos verificadas por firma de archivo y tamaño
- 🟠 MEDIO: el límite de envíos vive en memoria de cada instancia; si hay abuso, moverlo a Firestore o Upstash
- 🟠 MEDIO: considerar Cloudflare Turnstile o reCAPTCHA si llega spam (requiere ajustar la CSP)

**Resultado:** 0 hallazgos altos.
