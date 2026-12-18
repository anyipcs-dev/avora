// Utilidades compartidas para leer/escribir la bóveda de Obsidian.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const VAULT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../vault');
export const CARPETAS = ['agentes', 'aprendizajes', 'decisiones', 'reutilizables', 'borrables', 'archivo', 'tareas'];

const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'nota';

function seguro(rel) {
  const abs = path.resolve(VAULT, rel);
  if (!abs.startsWith(VAULT + path.sep)) throw new Error('Ruta fuera de la bóveda');
  return abs;
}

export function parsear(texto) {
  const m = texto.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, cuerpo: texto };
  const meta = {};
  for (const linea of m[1].split(/\r?\n/)) {
    const i = linea.indexOf(':');
    if (i > 0) meta[linea.slice(0, i).trim()] = linea.slice(i + 1).trim();
  }
  return { meta, cuerpo: m[2] };
}

const serializar = (meta, cuerpo) =>
  `---\n${Object.entries(meta).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\n\n${cuerpo.trim()}\n`;

export function listar() {
  const out = [];
  for (const c of CARPETAS) {
    const dir = path.join(VAULT, c);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) if (f.endsWith('.md')) {
      const rel = `${c}/${f}`;
      const { meta, cuerpo } = parsear(fs.readFileSync(path.join(dir, f), 'utf8'));
      out.push({ ruta: rel, titulo: f.replace(/\.md$/, ''), meta, cuerpo });
    }
  }
  return out;
}

export function guardar({ titulo, contenido, agente = 'equipo', tipo = 'aprendizaje', carpeta, enlaces = [] }) {
  const destino = carpeta || ({ aprendizaje: 'aprendizajes', decision: 'decisiones', reutilizable: 'reutilizables', tarea: 'tareas' }[tipo] || 'aprendizajes');
  if (!CARPETAS.includes(destino)) throw new Error(`Carpeta inválida: ${destino}`);
  const nombre = slugify(titulo);
  const rel = `${destino}/${nombre}.md`;
  const links = [`[[agentes/${agente}|${agente}]]`, ...enlaces.map((e) => `[[${e}]]`)];
  const meta = { titulo, agente, tipo, fecha: new Date().toISOString().slice(0, 10), estado: 'activa' };
  fs.mkdirSync(path.join(VAULT, destino), { recursive: true });
  fs.writeFileSync(seguro(rel), serializar(meta, `# ${titulo}\n\n${contenido}\n\nRelacionado: ${links.join(' · ')}`));
  asegurarAgente(agente);
  return rel;
}

export function asegurarAgente(agente) {
  const rel = `agentes/${agente}.md`;
  const abs = seguro(rel);
  if (!fs.existsSync(abs)) {
    fs.writeFileSync(abs, serializar({ titulo: agente, agente, tipo: 'agente', fecha: new Date().toISOString().slice(0, 10), estado: 'activa' },
      `# ${agente}\n\nNodo del agente en la memoria. Todo lo que aprende se enlaza aquí.\n\n[[MAPA]]`));
  }
}

export function mover(rel, carpeta, estado) {
  const abs = seguro(rel);
  if (!fs.existsSync(abs)) throw new Error(`No existe: ${rel}`);
  const { meta, cuerpo } = parsear(fs.readFileSync(abs, 'utf8'));
  meta.estado = estado;
  const nuevo = `${carpeta}/${path.basename(rel)}`;
  fs.writeFileSync(seguro(nuevo), serializar(meta, cuerpo));
  if (nuevo !== rel) fs.unlinkSync(abs);
  return nuevo;
}

export function enlazar(origen, destino) {
  const abs = seguro(origen);
  fs.appendFileSync(abs, `\n- Ver también [[${destino.replace(/\.md$/, '')}]]\n`);
}

export function buscar(consulta, limite = 8) {
  const terminos = consulta.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\W+/).filter((t) => t.length > 2);
  return listar().map((n) => {
    const texto = (n.titulo + ' ' + n.cuerpo).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const puntaje = terminos.reduce((s, t) => s + (texto.split(t).length - 1), 0);
    return { ...n, puntaje };
  }).filter((n) => n.puntaje > 0).sort((a, b) => b.puntaje - a.puntaje).slice(0, limite);
}

export function borrar(rel) {
  if (!rel.startsWith('borrables/')) throw new Error('Solo se pueden borrar notas que estén en borrables/ (marcar_borrable primero).');
  fs.unlinkSync(seguro(rel));
}
