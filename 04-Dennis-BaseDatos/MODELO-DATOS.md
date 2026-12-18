# Modelo de datos (Dennis)

## Firestore
| Colección | Documento | Quién escribe | Quién lee |
|---|---|---|---|
| `leads` | contrato `lead` 1.0.0 + `estado` (`nuevo`/`contactado`/`cotizado`/`cerrado`/`descartado`), `creado`, `creadoServidor`, `fotos` (rutas Storage) | `/api/leads` (Admin SDK) | Equipo AVORA desde la consola Firebase (futuro: panel/CRM) |
| `proyectos` (futuro) | contrato `proyecto` | Panel admin | Web |
| `servicios` (futuro) | contrato `servicio` | Panel admin | Web |

## Storage
`leads/{leadId}/foto-N.{jpeg|png|webp}` — privado.

## Reglas
`avora-web/firestore.rules` y `storage.rules`: todo denegado al cliente. Solo el servidor con cuenta de servicio.

## Pasos que hace el dueño (una vez)
1. `npm i -g firebase-tools` y `firebase login`.
2. Crear el proyecto en https://console.firebase.google.com (p. ej. `somosavora`) y activar Firestore (región `southamerica-east1` o `us-east1`) y Storage.
3. En `avora-web/`: `firebase use --add` (elige el proyecto) y luego Dennis ejecuta `firebase deploy --only firestore,storage`.
4. Configuración del proyecto → Cuentas de servicio → Generar clave privada. Pega el JSON (en una línea) como variable `FIREBASE_SERVICE_ACCOUNT_JSON` en Vercel (`vercel env add`), **nunca** en el repositorio.
