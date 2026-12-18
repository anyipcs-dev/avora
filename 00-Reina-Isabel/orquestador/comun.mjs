// Utilidades comunes de Reina Isabel: rutas, backlog, estado de la sala y llamadas a Claude.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import { query } from '@anthropic-ai/claude-agent-sdk';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const REINA = path.join(RAIZ, '00-Reina-Isabel');
export const BACKLOG = path.join(REINA, 'backlog.json');
export const ESTADO_SALA = path.join(RAIZ, 'sala-cafe', 'estado.json');
export const AGENTES = JSON.parse(fs.readFileSync(path.join(REINA, 'agentes.json'), 'utf8'));
export const hoy = () => new Date().toISOString().slice(0, 10);

export const leerBacklog = () => JSON.parse(fs.readFileSync(BACKLOG, 'utf8'));
export const guardarBacklog = (b) => fs.writeFileSync(BACKLOG, JSON.stringify(b, null, 2) + '\n');
export const agente = (slug) => AGENTES.find((a) => a.slug === slug);

/** Estado que pinta la sala de café 3D. */
export function actualizarSala(cambios) {
  let e = { actualizado: '', modo: 'trabajo', activo: null, tarea: null, agentes: {} };
  try { e = { ...e, ...JSON.parse(fs.readFileSync(ESTADO_SALA, 'utf8')) }; } catch {}
  Object.assign(e, cambios, { actualizado: new Date().toISOString() });
  fs.mkdirSync(path.dirname(ESTADO_SALA), { recursive: true });
  fs.writeFileSync(ESTADO_SALA, JSON.stringify(e, null, 2) + '\n');
  return e;
}

/** Corre a Claude (Agent SDK) y devuelve el texto final. */
export async function correrClaude(prompt, { cwd = RAIZ, herramientas = [], mcp = [], maxTurns = 1, sistema, onTexto } = {}) {
  const mcpJson = JSON.parse(fs.readFileSync(path.join(RAIZ, '.mcp.json'), 'utf8')).mcpServers;
  const mcpServers = Object.fromEntries(mcp.filter((m) => mcpJson[m]).map((m) => {
    const s = mcpJson[m];
    // rutas relativas a la raíz
    return [m, { ...s, args: s.args.map((a) => (a.endsWith('.mjs') || a.startsWith('.playwright')) ? path.join(RAIZ, a) : a) }];
  }));
  let final = '';
  for await (const msg of query({
    prompt,
    options: {
      cwd,
      maxTurns,
      mcpServers,
      allowedTools: [...herramientas, ...Object.keys(mcpServers).map((m) => `mcp__${m}`)],
      permissionMode: herramientas.length ? 'acceptEdits' : 'default',
      settingSources: ['project'],
      ...(sistema ? { systemPrompt: { type: 'preset', preset: 'claude_code', append: sistema } } : {}),
    },
  })) {
    if (msg.type === 'assistant' && onTexto) {
      for (const b of msg.message?.content ?? []) if (b.type === 'text') onTexto(b.text);
    }
    if (msg.type === 'result') {
      if (msg.subtype !== 'success') throw new Error(`Claude terminó con ${msg.subtype}`);
      final = msg.result;
    }
  }
  return final;
}

/** Envía un mensaje al dueño por Telegram (si hay token configurado). */
export async function avisarTelegram(texto) {
  const { TELEGRAM_BOT_TOKEN: t, TELEGRAM_CHAT_ID: c } = process.env;
  if (!t || !c) { console.log('[telegram desactivado]', texto); return; }
  for (let i = 0; i < texto.length; i += 3900) {
    await fetch(`https://api.telegram.org/bot${t}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: c, text: texto.slice(i, i + 3900) }),
    });
  }
}
