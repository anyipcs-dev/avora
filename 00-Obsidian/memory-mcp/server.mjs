#!/usr/bin/env node
// MCP "memoria": la memoria compartida del equipo, guardada como notas en la bóveda de Obsidian.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import * as V from './vault.mjs';

const server = new McpServer({ name: 'memoria', version: '1.0.0' });
const texto = (t) => ({ content: [{ type: 'text', text: t }] });

server.registerTool('guardar_nota', {
  description: 'Guarda un aprendizaje, decisión, tarea o pieza reutilizable en la memoria (Obsidian).',
  inputSchema: {
    titulo: z.string().min(3),
    contenido: z.string().min(1),
    agente: z.string().describe('slug del agente: reina-isabel, ana, beatriz, ...'),
    tipo: z.enum(['aprendizaje', 'decision', 'reutilizable', 'tarea']).default('aprendizaje'),
    enlaces: z.array(z.string()).default([]).describe('Otras notas a enlazar, ej. "decisiones/usar-astro"'),
  },
}, async (a) => texto(`Guardada: ${V.guardar(a)}`));

server.registerTool('buscar', {
  description: 'Busca en la memoria del equipo y devuelve las notas más relevantes.',
  inputSchema: { consulta: z.string(), limite: z.number().int().min(1).max(20).default(8) },
}, async ({ consulta, limite }) => {
  const r = V.buscar(consulta, limite);
  return texto(r.length ? r.map((n) => `## ${n.ruta}\n${n.cuerpo.slice(0, 800)}`).join('\n\n') : 'Sin resultados.');
});

server.registerTool('listar', {
  description: 'Lista las notas de la memoria (opcionalmente de una carpeta).',
  inputSchema: { carpeta: z.enum(V.CARPETAS).optional() },
}, async ({ carpeta }) => texto(V.listar().filter((n) => !carpeta || n.ruta.startsWith(carpeta + '/'))
  .map((n) => `- ${n.ruta} (${n.meta.agente ?? '?'}, ${n.meta.estado ?? '?'})`).join('\n') || 'Vacía.'));

server.registerTool('enlazar', {
  description: 'Crea un enlace [[...]] de una nota a otra para que se vea en el grafo.',
  inputSchema: { origen: z.string(), destino: z.string() },
}, async ({ origen, destino }) => { V.enlazar(origen, destino); return texto('Enlazadas.'); });

server.registerTool('marcar_borrable', {
  description: 'Mueve una nota obsoleta a borrables/ para que el dueño decida si se borra.',
  inputSchema: { ruta: z.string() },
}, async ({ ruta }) => texto(`Movida a ${V.mover(ruta, 'borrables', 'borrable')}`));

server.registerTool('reutilizar', {
  description: 'Mueve una nota a reutilizables/ (conocimiento que sirve para otros proyectos).',
  inputSchema: { ruta: z.string() },
}, async ({ ruta }) => texto(`Movida a ${V.mover(ruta, 'reutilizables', 'reutilizable')}`));

server.registerTool('archivar', {
  description: 'Archiva una nota (no se borra, deja de estar activa).',
  inputSchema: { ruta: z.string() },
}, async ({ ruta }) => texto(`Movida a ${V.mover(ruta, 'archivo', 'archivada')}`));

server.registerTool('recordar', {
  description: 'Saca una nota de archivo/ o borrables/ y la vuelve a activar en aprendizajes/.',
  inputSchema: { ruta: z.string() },
}, async ({ ruta }) => texto(`Recuperada en ${V.mover(ruta, 'aprendizajes', 'activa')}`));

server.registerTool('borrar', {
  description: 'Borra definitivamente una nota que esté en borrables/. Solo con aprobación del dueño.',
  inputSchema: { ruta: z.string(), aprobado_por_dueno: z.literal(true) },
}, async ({ ruta }) => { V.borrar(ruta); return texto(`Borrada: ${ruta}`); });

await server.connect(new StdioServerTransport());
