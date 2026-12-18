# Guía DNS — somosavora.com → Vercel (Gertrudis)

1. Despliega a producción: `bash 07-Gertrudis-Nube/desplegar-vercel.sh --prod` (con tu aprobación).
2. Agrega los dominios: `cd avora-web && vercel domains add somosavora.com && vercel domains add www.somosavora.com`.
3. En el panel de tu registrador (donde compraste somosavora.com), zona DNS:

| Tipo | Nombre | Valor |
|---|---|---|
| A | @ | `76.76.21.21` |
| CNAME | www | `cname.vercel-dns.com` |

> Verifica los valores exactos que muestre Vercel en Project → Settings → Domains; si indica otros, usa esos.

4. **No borres** los registros MX/TXT del correo `hola@somosavora.com` (si los borras, el correo deja de funcionar).
5. Espera la propagación (minutos a horas). Vercel emite el certificado HTTPS automáticamente.
6. Gertrudis verifica con `playwright-gertrudis` que https://somosavora.com carga y Hanna revisa las cabeceras.
