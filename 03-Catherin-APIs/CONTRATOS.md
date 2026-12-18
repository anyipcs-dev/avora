# Contratos (Catherin)

Fuente de verdad: `contratos/*.schema.json`. Se copian a `avora-web/src/contracts/` (el script `npm run contratos` en avora-web verifica que estén sincronizados y que los ejemplos pasen/fallen).

| Contrato | Productor | Consumidor | Almacén |
|---|---|---|---|
| `lead` 1.0.0 | Formulario `/contacto` | `POST /api/leads` | Firestore `leads` + Storage `leads/{id}/` |
| `proyecto` 1.0.0 | `src/content/proyectos/*.md` | Galería | Archivos (futuro: Firestore `proyectos`) |
| `servicio` 1.0.0 | `src/data/servicios.js` | Páginas de servicio | Archivos (futuro: Firestore `servicios`) |

Respuestas de `/api/leads`: `201 {ok:true,id}` · `400 {ok:false,errores:[...]}` · `405` · `413` · `429 {ok:false,error:"demasiadas-solicitudes"}` · `500`.
