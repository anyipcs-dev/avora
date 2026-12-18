#!/usr/bin/env node
// Scrum con café ☕ — consolida los dailies de todos los agentes y los envía por Telegram.
import fs from 'node:fs';
import path from 'node:path';
import { RAIZ, REINA, AGENTES, leerBacklog, actualizarSala, avisarTelegram, hoy } from './comun.mjs';

export async function scrumConCafe() {
  const fecha = hoy();
  actualizarSala({ modo: 'cafe', activo: null, tarea: 'Scrum con café ☕' });
  const b = leerBacklog();
  const cuenta = (e) => b.tareas.filter((t) => t.estado === e).length;
  const partes = [`# ☕ Scrum con café — ${fecha}`, '',
    `**Sprint ${b.sprint}** · hechas ${cuenta('hecha')} · en progreso ${cuenta('en_progreso')} · pendientes ${cuenta('pendiente')} · bloqueadas ${cuenta('bloqueada')}`, ''];
  for (const a of AGENTES) {
    const archivo = path.join(RAIZ, a.dir, 'reportes', `${fecha}.md`);
    const contenido = fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8').trim() : '_Sin reporte hoy (no tuvo tarea activa)._';
    partes.push(`## ${a.name} — ${a.rol}`, contenido, '');
  }
  const bloqueadas = b.tareas.filter((t) => t.estado === 'bloqueada');
  if (bloqueadas.length) partes.push('## 🚨 Necesito de ti', ...bloqueadas.map((t) => `- ${t.id} ${t.titulo}: ${t.requiereDueno ?? t.motivo?.slice(0, 200)}`), '');
  const texto = partes.join('\n');
  fs.writeFileSync(path.join(REINA, 'dailies', `${fecha}.md`), texto + '\n');
  await avisarTelegram(texto.replace(/[#*_]/g, ''));
  setTimeout(() => actualizarSala({ modo: 'trabajo', tarea: null }), 60_000).unref();
  return texto;
}

if (process.argv[1]?.endsWith('daily.mjs')) console.log(await scrumConCafe());
