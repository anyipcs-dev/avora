#!/usr/bin/env node
// MCP local "avora-builder" (Agente 1 · Ana): herramientas para que Claude Code construya somosavora.com.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const WEB = path.join(RAIZ, 'avora-web');
const SDD = path.join(RAIZ, '00-Reina-Isabel', 'sdd');
const texto = (t) => ({ content: [{ type: 'text', text: String(t) }] });
const server = new McpServer({ name: 'avora-builder', version: '1.0.0' });

function npm(script) {
  const r = spawnSync('npm', ['run', script], { cwd: WEB, encoding: 'utf8', shell: true, timeout: 10 * 60_000 });
  return `${r.status === 0 ? '✅' : '❌'} npm run ${script} (código ${r.status})\n${(r.stdout + '\n' + r.stderr).slice(-4000)}`;
}

server.registerTool('leer_sdd', {
  description: 'Lee un documento SDD de AVORA (diagnostico, usuario-final, historias-usuario, spec, plan-tareas).',
  inputSchema: { doc: z.enum(['diagnostico', 'usuario-final', 'historias-usuario', 'spec', 'plan-tareas']) },
}, async ({ doc }) => texto(fs.readFileSync(path.join(SDD, `${doc}.md`), 'utf8')));

server.registerTool('estado_backlog', { description: 'Muestra el backlog del sprint con el estado de cada tarea.' },
  async () => texto(fs.readFileSync(path.join(RAIZ, '00-Reina-Isabel', 'backlog.json'), 'utf8')));

server.registerTool('mapa_sitio', { description: 'Lista las páginas, componentes y contenidos actuales de avora-web.' }, async () => {
  const out = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else out.push(path.relative(WEB, p).split(path.sep).join('/')); } };
  for (const d of ['src', 'api']) if (fs.existsSync(path.join(WEB, d))) walk(path.join(WEB, d));
  return texto(out.join('\n'));
});

server.registerTool('construir', { description: 'Ejecuta npm run build en avora-web y devuelve el resultado.' }, async () => texto(npm('build')));
server.registerTool('probar', {
  description: 'Ejecuta pruebas de avora-web: contratos, api o ux.',
  inputSchema: { suite: z.enum(['contratos', 'test:api', 'test:ux']) },
}, async ({ suite }) => texto(npm(suite)));

server.registerTool('validar_lead', {
  description: 'Valida un objeto lead contra el contrato de Catherin (lead.schema.json) sin guardarlo.',
  inputSchema: { lead: z.record(z.string(), z.any()) },
}, async ({ lead }) => {
  const { validarLead } = await import(path.join(WEB, 'src', 'contracts', 'validar.mjs').replace(/^(\w):/, 'file:///$1:'));
  const r = validarLead(lead);
  return texto(r.ok ? '✅ Lead válido' : '❌ ' + JSON.stringify(r.errores, null, 2));
});

server.registerTool('nuevo_proyecto', {
  description: 'Crea un proyecto en la galería (src/content/proyectos). tipo debe ser honesto: instalado solo si existe en la realidad.',
  inputSchema: {
    slug: z.string().regex(/^[a-z0-9-]+$/), titulo: z.string(), servicio: z.enum(['cocinas', 'closets', 'entretenimiento', 'escritorios', 'personalizado']),
    tipo: z.enum(['instalado', 'render-conceptual', 'propuesta']), necesidad: z.string(), solucion: z.string(), imagen: z.string().describe('ruta en /public, ej. /img/proyectos/x.webp'),
  },
}, async (p) => {
  const f = path.join(WEB, 'src', 'content', 'proyectos', `${p.slug}.md`);
  if (fs.existsSync(f)) return texto('Ya existe ese proyecto.');
  fs.writeFileSync(f, `---\ntitulo: "${p.titulo}"\nservicio: ${p.servicio}\ntipo: ${p.tipo}\nimagen: "${p.imagen}"\nnecesidad: "${p.necesidad}"\ndestacado: false\n---\n\n${p.solucion}\n`);
  return texto(`Creado ${path.relative(RAIZ, f)}`);
});

await server.connect(new StdioServerTransport());
