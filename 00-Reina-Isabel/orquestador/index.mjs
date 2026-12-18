#!/usr/bin/env node
// Reina Isabel — orquestador vertical.
// Uso:  npm run reina          → ejecuta SOLO la siguiente tarea pendiente
//       npm run reina:loop     → ejecuta tareas una tras otra hasta acabar o bloquearse
//       node index.mjs --sdd "<pedido nuevo>"  → aplica SDD y agrega tareas al backlog
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, REINA, AGENTES, agente, leerBacklog, guardarBacklog, actualizarSala, correrClaude, avisarTelegram, hoy } from './comun.mjs';

const MAX_INTENTOS = 3;
const HERRAMIENTAS_AGENTE = ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'Bash'];

function verificar(tarea) {
  if (!tarea.verificacion) return { ok: true, salida: 'sin verificación' };
  try {
    const salida = execSync(tarea.verificacion, { cwd: RAIZ, stdio: 'pipe', encoding: 'utf8', timeout: 10 * 60_000, shell: 'bash' });
    return { ok: true, salida: salida.slice(-1500) };
  } catch (e) {
    return { ok: false, salida: `${e.stdout ?? ''}\n${e.stderr ?? ''}`.slice(-1500) };
  }
}

export async function ejecutarSiguiente() {
  const backlog = leerBacklog();
  const tarea = backlog.tareas.find((t) => t.estado === 'pendiente' || t.estado === 'en_progreso');
  if (!tarea) return { fin: true };
  if (backlog.tareas.some((t) => t.estado === 'bloqueada')) {
    return { bloqueada: backlog.tareas.find((t) => t.estado === 'bloqueada') };
  }
  const a = agente(tarea.agente);
  tarea.estado = 'en_progreso';
  tarea.intentos = (tarea.intentos ?? 0);
  guardarBacklog(backlog);
  actualizarSala({ modo: 'trabajo', activo: a.slug, tarea: `${tarea.id} · ${tarea.titulo}` });
  await avisarTelegram(`👑 Reina Isabel: ${a.name} empieza ${tarea.id} — ${tarea.titulo}`);

  let ultimoError = '';
  while (tarea.intentos < MAX_INTENTOS) {
    tarea.intentos++;
    guardarBacklog(backlog);
    const prompt = `Eres ${a.name} (${a.rol}). Tarea ${tarea.id}: "${tarea.titulo}".
Historias de usuario: ${tarea.historias?.join(', ') ?? '-'} (ver 00-Reina-Isabel/sdd/historias-usuario.md).
Lee ${a.dir}/CLAUDE.md, CLAUDE.md de la raíz y 00-Reina-Isabel/sdd/spec.md antes de empezar.
${tarea.detalle ? 'Detalle: ' + tarea.detalle + '\n' : ''}Al terminar se ejecutará esta verificación y debe pasar: \`${tarea.verificacion}\`.
${ultimoError ? 'El intento anterior falló la verificación con:\n' + ultimoError + '\nCorrígelo.' : ''}
No cambies el estado del backlog: lo hace Reina Isabel. Escribe tu daily en ${a.dir}/reportes/${hoy()}.md y guarda tus aprendizajes con la herramienta guardar_nota del MCP memoria.
Termina con un resumen de 3 líneas.`;
    let resumen = '';
    try {
      resumen = await correrClaude(prompt, { cwd: RAIZ, herramientas: HERRAMIENTAS_AGENTE, mcp: a.mcp, maxTurns: 80 });
    } catch (e) { ultimoError = String(e.message); continue; }
    const v = verificar(tarea);
    if (v.ok) {
      tarea.estado = 'hecha';
      tarea.terminada = new Date().toISOString();
      tarea.resumen = resumen.slice(0, 1500);
      guardarBacklog(backlog);
      actualizarSala({ modo: 'trabajo', activo: null, tarea: null });
      await avisarTelegram(`✅ ${a.name} terminó ${tarea.id}.\n${resumen.slice(0, 1200)}`);
      return { tarea };
    }
    ultimoError = v.salida;
  }
  tarea.estado = 'bloqueada';
  tarea.motivo = ultimoError.slice(0, 1500);
  guardarBacklog(backlog);
  actualizarSala({ modo: 'trabajo', activo: null, tarea: `BLOQUEADA ${tarea.id}` });
  await avisarTelegram(`🚨 ALERTA: ${a.name} no pudo cerrar ${tarea.id} tras ${MAX_INTENTOS} intentos.${tarea.requiereDueno ? `\nNecesito que hagas: ${tarea.requiereDueno}` : ''}\n${ultimoError.slice(0, 800)}\nResponde /seguir ${tarea.id} cuando esté resuelto.`);
  return { bloqueada: tarea };
}

export function desbloquear(id) {
  const b = leerBacklog();
  const t = b.tareas.find((x) => x.id === id && x.estado === 'bloqueada');
  if (!t) return false;
  t.estado = 'pendiente'; t.intentos = 0; delete t.motivo;
  guardarBacklog(b);
  return true;
}

/** SDD: convierte un pedido del dueño en historias + tareas verticales. */
export async function aplicarSDD(pedido) {
  const backlog = leerBacklog();
  const siguienteId = backlog.tareas.length + 1;
  const respuesta = await correrClaude(`Eres Reina Isabel, líder del equipo. El dueño pide: """${pedido}"""
Aplica SDD: lee 00-Reina-Isabel/sdd/*.md, agrega al final de 00-Reina-Isabel/sdd/historias-usuario.md las historias nuevas (con criterios de aceptación) y anota en 00-Reina-Isabel/sdd/spec.md lo que cambie.
Luego responde SOLO con un bloque JSON: {"resumen": "...", "dudas": ["..."], "tareas": [{"agente": "<slug>", "titulo": "...", "detalle": "...", "historias": ["HU-.."], "verificacion": "<comando bash desde la raíz>"}]}
Agentes válidos: ${AGENTES.filter((a) => a.n).map((a) => `${a.slug} (${a.rol})`).join(', ')}. Orden vertical: contratos → base de datos → backend → frontend → UX → seguridad → git → despliegue. Si hay dudas que solo el dueño puede resolver, no inventes: ponlas en "dudas".`,
  { herramientas: ['Read', 'Edit', 'Write', 'Glob'], mcp: ['memoria'], maxTurns: 20 });
  const json = JSON.parse(respuesta.slice(respuesta.indexOf('{'), respuesta.lastIndexOf('}') + 1));
  json.tareas.forEach((t, i) => backlog.tareas.push({ id: `T${siguienteId + i}`, estado: 'pendiente', ...t }));
  guardarBacklog(backlog);
  return json;
}

if (/orquestador[\\/]index\.mjs$/.test(process.argv[1] ?? '')) {
  const args = process.argv.slice(2);
  if (args[0] === '--sdd') {
    const r = await aplicarSDD(args.slice(1).join(' '));
    console.log(JSON.stringify(r, null, 2));
  } else if (args[0] === '--loop') {
    for (;;) {
      const r = await ejecutarSiguiente();
      if (r.fin) { console.log('🎉 Backlog terminado'); await avisarTelegram('🎉 Backlog del sprint terminado.'); break; }
      if (r.bloqueada) { console.log('⛔ Bloqueada:', r.bloqueada.id); break; }
    }
  } else {
    console.log(await ejecutarSiguiente());
  }
}
