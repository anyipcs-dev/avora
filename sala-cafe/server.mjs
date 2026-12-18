#!/usr/bin/env node
// Sala de café 3D del equipo: http://localhost:4330
// Sirve la sala y emite por WebSocket cada cambio de estado.json (lo escribe Reina Isabel).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(DIR, '..');
const ESTADO = path.join(DIR, 'estado.json');
const PUERTO = 4330;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
const AGENTES = JSON.parse(fs.readFileSync(path.join(RAIZ, '00-Reina-Isabel', 'agentes.json'), 'utf8'));

if (!fs.existsSync(ESTADO)) fs.writeFileSync(ESTADO, JSON.stringify({ modo: 'trabajo', activo: null, tarea: null }, null, 2));
const leerEstado = () => { try { return JSON.parse(fs.readFileSync(ESTADO, 'utf8')); } catch { return {}; } };

function ultimoReporte(slug) {
  const a = AGENTES.find((x) => x.slug === slug);
  if (!a) return null;
  const dir = path.join(RAIZ, a.dir, 'reportes');
  const archivos = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f)).sort() : [];
  return archivos.length ? fs.readFileSync(path.join(dir, archivos.at(-1)), 'utf8') : 'Sin reportes todavía.';
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/estado') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ...leerEstado(), equipo: AGENTES })); }
  if (url.pathname === '/api/reporte') { res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); return res.end(ultimoReporte(url.searchParams.get('agente'))); }
  const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const abs = path.resolve(DIR, rel);
  if (!abs.startsWith(DIR) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(abs)] || 'application/octet-stream' });
  fs.createReadStream(abs).pipe(res);
});

const wss = new WebSocketServer({ server });
const emitir = () => { const m = JSON.stringify(leerEstado()); wss.clients.forEach((c) => c.readyState === 1 && c.send(m)); };
wss.on('connection', (ws) => ws.send(JSON.stringify(leerEstado())));
let t; fs.watch(DIR, (_, f) => { if (f === 'estado.json') { clearTimeout(t); t = setTimeout(emitir, 80); } });

server.listen(PUERTO, '127.0.0.1', () => console.log(`☕ Sala de café en http://localhost:${PUERTO}`));
