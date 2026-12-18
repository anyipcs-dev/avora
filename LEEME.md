# 👑 Equipo agéntico AVORA

Equipo de desarrollo full stack de agentes de IA, liderado por **Reina Isabel**, que construye **somosavora.com**.

## Qué hay aquí
| Carpeta | Qué es |
|---|---|
| `00-Reina-Isabel/` | Líder: SDD (`sdd/`), `backlog.json`, orquestador vertical, bot de Telegram, dailies |
| `00-Obsidian/` | Memoria: bóveda Obsidian (`vault/`), MCP `memoria`, chat con la memoria |
| `01-Ana-Backend/` … `08-Hanna-Seguridad/` | Un agente por carpeta: `CLAUDE.md`, `tareas/`, `reportes/` y sus herramientas |
| `avora-web/` | La web de AVORA (Astro + Three.js + API de leads + Firebase) |
| `sala-cafe/` | Sala 3D donde ves a los agentes trabajar y tomar café |
| `.claude/agents/` | Los 10 agentes como subagentes de Claude Code |
| `.mcp.json` | MCP: `memoria`, `avora-builder` y un Chromium + Playwright por agente |

## Arrancar (en la terminal, desde esta carpeta)
1. `copy .env.example .env` y completa los valores (token de Telegram, número de WhatsApp…).
2. Web: `npm --prefix avora-web run dev` → http://localhost:4321
3. Sala de café: `npm run sala` → http://localhost:4330
4. Chat de memoria: `npm run memoria:chat` → http://localhost:4320
5. Reina Isabel en Telegram: `npm run telegram` (escríbele `/start`, copia tu chat id en `.env`, reinicia).
6. Sin Telegram: `npm run reina` (una tarea) o `npm run reina:loop` (todas, en orden vertical). `npm run daily` para el scrum con café.

## Comandos de Telegram
`/estado` `/backlog` `/daily` `/seguir [id]` `/pausa` `/tarea <pedido>` `/memoria <pregunta>` — y audios de voz (se transcriben en tu PC).

## Lo que solo puedes hacer tú
- Crear el bot con @BotFather y poner el token en `.env`.
- `firebase login`, `gh auth login`, `vercel login`.
- Iniciar sesión en ChatGPT/Canva en el Chromium de Beatriz.
- Entregar el logo oficial (→ `avora-web/public/logo/avora.svg`) y cambiar el DNS de somosavora.com (`07-Gertrudis-Nube/dns-somosavora.md`).
- Instalar Obsidian y el plugin 3D Graph (`00-Obsidian/LEEME.md`).
