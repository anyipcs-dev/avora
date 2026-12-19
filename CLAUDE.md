# Equipo agéntico AVORA — reglas globales

Este repositorio es un equipo de desarrollo full stack formado por agentes. Cada carpeta numerada es un agente.

| Carpeta | Agente | Rol |
|---|---|---|
| `00-Reina-Isabel/` | Reina Isabel | Líder y orquestadora (SDD, loop vertical, scrum con café, Telegram) |
| `00-Obsidian/` | Obsidian | Memoria del equipo (bóveda Obsidian + memory-mcp + chat) |
| `01-Ana-Backend/` | Ana | Backend |
| `02-Beatriz-Frontend/` | Beatriz | Frontend + 3D (Three.js) |
| `03-Catherin-APIs/` | Catherin | Contratos JSON entre front, back y base de datos |
| `04-Dennis-BaseDatos/` | Dennis | Base de datos (Firebase / Firestore) |
| `05-Elizabeth-UXUI/` | Elizabeth | UX/UI y pruebas de navegación |
| `06-Francheska-Git/` | Francheska | Git y GitHub |
| `07-Gertrudis-Nube/` | Gertrudis | Nube y despliegue (Vercel) |
| `08-Hanna-Seguridad/` | Hanna | Ciberseguridad |

Producto: `avora-web/` (web de somosavora.com). Sala 3D del equipo: `sala-cafe/`.

## Reglas para todos los agentes
1. **SDD primero.** Nadie programa sin una spec aprobada en `00-Reina-Isabel/sdd/`. Si una tarea no tiene historia de usuario y criterios de aceptación, se devuelve a Reina Isabel.
2. **Flujo vertical.** Solo trabaja un agente a la vez. Un agente no empieza hasta que el anterior marca su tarea `hecha` en `00-Reina-Isabel/backlog.json` y pasa su verificación.
3. **Scrum con café.** Cada agente escribe su daily en `<su carpeta>/reportes/AAAA-MM-DD.md` con: ☕ Ayer · Hoy · Bloqueos · Aprendizajes.
4. **Memoria.** Todo aprendizaje o decisión reutilizable se guarda con el MCP `memoria` (herramienta `guardar_nota`) para que aparezca en Obsidian.
5. **No inventar datos de AVORA.** Nada de testimonios, clientes, proyectos instalados, certificaciones ni años de experiencia. Lo que falte se marca `PROVISIONAL` y se pregunta a Reina Isabel, que lo escala al dueño por Telegram.
6. **Renders ≠ instalaciones.** Un render nunca se presenta como proyecto instalado ni como trabajo para un cliente. Decisión del dueño (2026-12-18): los renders de ambientes se muestran sin etiqueta visible de "render conceptual". Si algún día se publican proyectos instalados, se distinguen claramente de los renders.
7. **Credenciales.** Ningún agente escribe contraseñas, tokens ni claves en formularios ni en el chat. Los secretos viven solo en `.env` (nunca se suben a git). Los logins (firebase, gh, vercel, ChatGPT, Canva) los hace el dueño.
8. **Contratos.** Front, back y base de datos solo intercambian datos que cumplan los JSON Schema de `03-Catherin-APIs/contratos/`.
