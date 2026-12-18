#!/usr/bin/env node
// Página local para chatear con la memoria: http://localhost:4320
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { preguntarMemoria } from './responder.mjs';
import { listar } from '../memory-mcp/vault.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PUERTO = 4320;
http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(DIR, 'index.html')));
  }
  if (req.method === 'GET' && req.url === '/api/notas') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(listar().map(({ ruta, meta }) => ({ ruta, meta }))));
  }
  if (req.method === 'POST' && req.url === '/api/preguntar') {
    let cuerpo = '';
    for await (const c of req) { cuerpo += c; if (cuerpo.length > 10_000) return res.writeHead(413).end(); }
    const { pregunta } = JSON.parse(cuerpo || '{}');
    const r = await preguntarMemoria(String(pregunta ?? '').slice(0, 2000));
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(r));
  }
  res.writeHead(404).end();
}).listen(PUERTO, '127.0.0.1', () => console.log(`🧠 Chat de memoria en http://localhost:${PUERTO}`));
