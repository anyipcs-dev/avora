# Agente Obsidian — memoria visible en 3D

## Abrir la memoria en Obsidian
1. Instala Obsidian: https://obsidian.md
2. "Open folder as vault" → elige `00-Obsidian/vault`.
3. Ajustes → Community plugins → activa → Browse → busca **3D Graph** → Install → Enable.
4. Paleta de comandos (Ctrl+P) → "3D Graph: Open 3D graph". Verás a cada agente como un nodo con sus aprendizajes y decisiones enlazados.

## Qué hay en la bóveda
| Carpeta | Uso |
|---|---|
| `agentes/` | Un nodo por agente; todo lo que aprende se enlaza aquí |
| `aprendizajes/` | Lo que el equipo aprende |
| `decisiones/` | Decisiones de producto y arquitectura |
| `reutilizables/` | Conocimiento para otros proyectos |
| `borrables/` | Candidatas a borrar — **tú decides** |
| `archivo/` | Inactivas, se pueden "recordar" |
| `tareas/` | Historial de tareas |

## Borrar, recordar, reutilizar
Los agentes usan el MCP `memoria` (`guardar_nota`, `buscar`, `enlazar`, `marcar_borrable`, `reutilizar`, `archivar`, `recordar`, `borrar`). `borrar` solo funciona sobre `borrables/` y exige tu aprobación. También puedes mover/borrar notas tú mismo en Obsidian.

## Chatear con la memoria
- Local: `npm run memoria:chat` → http://localhost:4320
- Telegram: `/memoria ¿qué decidimos sobre los renders?`
