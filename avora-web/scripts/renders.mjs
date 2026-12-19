// npm run renders — genera los renders 3D del catálogo y de los ambientes (Beatriz).
// Abre scripts/renders/estudio.html en Chromium (Playwright), arma cada escena con Three.js
// y guarda WebP optimizados en public/img/renders/. Uso: npm run renders [-- id1 id2 …]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { MUEBLES, ACABADO_RENDER } from '../src/data/muebles.js';

const RAIZ = path.resolve('.');
const SALIDA = path.join(RAIZ, 'public', 'img', 'renders');
const RUTAS = { '/three/': path.join(RAIZ, 'node_modules', 'three'), '/estudio/': path.join(RAIZ, 'scripts', 'renders') };
const TIPOS = { '.js': 'text/javascript', '.html': 'text/html' };
const ESCENAS = ['entretenimiento', 'escritorio', 'personalizado'];

const servidor = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const pref = Object.keys(RUTAS).find((p) => url.startsWith(p));
  const archivo = pref ? path.join(RUTAS[pref], url.slice(pref.length)) : null;
  if (!archivo || !archivo.startsWith(RUTAS[pref]) || !fs.existsSync(archivo)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(archivo)] ?? 'application/octet-stream' });
  fs.createReadStream(archivo).pipe(res);
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${servidor.address().port}`;

const solo = process.argv.slice(2);
const quiere = (id) => !solo.length || solo.includes(id);
fs.mkdirSync(path.join(SALIDA, 'muebles'), { recursive: true });

const navegador = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pagina = await navegador.newPage({ viewport: { width: 800, height: 600 } });
pagina.on('pageerror', (e) => console.error('  error en la escena:', e.message));
await pagina.goto(`${base}/estudio/estudio.html`);
await pagina.waitForFunction(() => window.estudioListo === true);

async function guardar(dataUrl, destino, ancho) {
  const png = Buffer.from(dataUrl.split(',')[1], 'base64');
  await sharp(png).resize({ width: ancho }).webp({ quality: 82, effort: 5 }).toFile(destino);
}

for (const m of MUEBLES.filter((m) => quiere(m.id))) {
  const t = Date.now();
  const url = await pagina.evaluate(({ m, a }) => window.renderizar({ tipo: 'mueble', mueble: m, acabadoNombre: a, ancho: 1600, alto: 1200 }), { m, a: ACABADO_RENDER[m.id] });
  await guardar(url, path.join(SALIDA, 'muebles', `${m.id}.webp`), 800);
  await pagina.evaluate(() => document.querySelectorAll('canvas').forEach((c) => c.remove()));
  console.log(`✔ ${m.id} (${ACABADO_RENDER[m.id]}) ${((Date.now() - t) / 1000).toFixed(1)} s`);
}
for (const e of ESCENAS.filter(quiere)) {
  const t = Date.now();
  const url = await pagina.evaluate((e) => window.renderizar({ tipo: 'escena', escena: e, ancho: 2000, alto: 1500 }), e);
  await guardar(url, path.join(SALIDA, `${e}.webp`), 1400);
  await pagina.evaluate(() => document.querySelectorAll('canvas').forEach((c) => c.remove()));
  console.log(`✔ escena ${e} ${((Date.now() - t) / 1000).toFixed(1)} s`);
}

await navegador.close();
servidor.close();
console.log(`\nRenders en ${SALIDA}`);
