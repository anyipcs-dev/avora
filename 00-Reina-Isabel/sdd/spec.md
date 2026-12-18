# SDD 4 · Especificación técnica — avora-web

## Arquitectura
- **Astro 5** (sitio estático, rápido, SEO por página) en `avora-web/`.
- **Three.js** solo en el hero (isla cliente, carga diferida, fallback estático, respeta `prefers-reduced-motion`).
- **API**: `avora-web/api/leads.js` — función serverless de Vercel (Node). Valida con `src/contracts/lead.schema.json` (Ajv), honeypot `empresa`, límite 5 envíos/10 min por IP, guarda en Firestore (`firebase-admin`) y fotos en Storage.
- **Base de datos**: Firestore (`leads`, futuras `proyectos`, `servicios`). Reglas: todo denegado al cliente; solo escribe el servidor (Admin SDK).
- **Contenido**: Astro content collections → `src/content/proyectos/*.md` con `tipo: instalado | render-conceptual | propuesta`.
- **Despliegue**: Vercel; dominio somosavora.com.

## Mapa del sitio
`/` · `/servicios/` · `/servicios/cocinas-integrales-medellin/` · `/servicios/closets-a-medida-medellin/` · `/servicios/centros-de-entretenimiento/` · `/servicios/escritorios-y-zonas-de-trabajo/` · `/servicios/mobiliario-personalizado/` · `/proyectos/` · `/nosotros/` · `/proceso/` · `/contacto/` · `/privacidad/`

## Inicio (8 secciones)
1 Hero · 2 Presentación · 3 Servicios (5 tarjetas, cocinas destacada) · 4 ¿Por qué AVORA? (4 beneficios) · 5 Proyectos destacados · 6 Proceso (6 pasos) · 7 CTA · 8 Contacto + footer.

## Identidad
Tokens: `--blanco-calido #FAF7F2`, `--arena #E8DCC8`, `--beige #D9C9AE`, `--greige #B8AFA3`, `--madera #A47C5B`, `--grafito #2E2E2C`, `--dorado-mate #B89B63` (solo acentos). Tipografía: Avenir (si está instalada) → Manrope 300/400/500.
**Paleta provisional**: debe reemplazarse por la del logo oficial cuando llegue.

## WhatsApp
`https://wa.me/${WHATSAPP_NUMBER}?text=Hola%20AVORA%2C%20quiero%20dise%C3%B1ar%20mi%20espacio...` — número desde variable de entorno `PUBLIC_WHATSAPP_NUMBER` (build).

## Analítica
`src/lib/analytics.js` → `track(evento, datos)`; envía a `dataLayer`/`gtag` solo si existen IDs. Eventos: `click_whatsapp`, `lead_enviado`.

## Seguridad
CSP estricta, HSTS, nosniff, Referrer-Policy, Permissions-Policy en `vercel.json`. Sin secretos en el cliente.

## Catálogo de muebles básicos (HU-12, HU-13)
- Datos: `src/data/muebles.js`, cumplen el contrato `mueble.schema.json` (Catherin). Agregar un mueble = agregar un objeto.
- Página `/muebles/`: render estático de todas las tarjetas (SEO) + filtrado en el navegador sin librerías.
- Cada tarjeta lleva una ilustración SVG generada a partir de sus medidas, puertas y cajones (no es foto).
- **PROVISIONAL:** los precios y medidas son de referencia hasta que el dueño entregue su lista oficial. Se muestran como "Precio de referencia" con la nota de que el valor final depende de medidas, herrajes y acabados.
