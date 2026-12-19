// npm run exportar — genera ../sitio-avora: copia estática y legible del sitio para Visual Studio Code.
// Resultado: un index.html por página, un solo css/estilos.css, js/ con nombres claros, img/ y fuentes/.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DESTINO = path.resolve('..', 'sitio-avora');
const CONSERVAR = new Set(['LEEME.md', '.vscode', '.git', '.gitignore', 'api', 'package.json']);

// 1. Limpia lo generado antes (conserva lo que se edita a mano) y compila.
if (fs.existsSync(DESTINO)) for (const f of fs.readdirSync(DESTINO)) if (!CONSERVAR.has(f)) fs.rmSync(path.join(DESTINO, f), { recursive: true, force: true });
execSync('npx astro build', { stdio: 'inherit', env: { ...process.env, EXPORTAR: '1' } });

const archivos = (dir, ext) => fs.readdirSync(dir, { recursive: true }).map((f) => path.join(dir, f)).filter((f) => f.endsWith(ext) && fs.statSync(f).isFile());
const htmls = archivos(DESTINO, '.html');

// 2. JavaScript: _astro/Nombre.astro_astro_type_script_index_0_lang.HASH.js → js/nombre.js
const renombres = new Map();
const dirAstro = path.join(DESTINO, '_astro');
fs.mkdirSync(path.join(DESTINO, 'js'), { recursive: true });
for (const f of fs.readdirSync(dirAstro).filter((f) => f.endsWith('.js'))) {
  const base = f.split('.')[0].toLowerCase();
  let nuevo = `${base}.js`, i = 2;
  while ([...renombres.values()].includes(nuevo)) nuevo = `${base}-${i++}.js`;
  renombres.set(f, nuevo);
}
const reemplazarNombres = (texto) => {
  for (const [viejo, nuevo] of renombres) texto = texto.replaceAll(`/_astro/${viejo}`, `/js/${nuevo}`).replaceAll(`_astro/${viejo}`, `js/${nuevo}`).replaceAll(`./${viejo}`, `./${nuevo}`);
  return texto;
};
for (const [viejo, nuevo] of renombres) {
  fs.writeFileSync(path.join(DESTINO, 'js', nuevo), reemplazarNombres(fs.readFileSync(path.join(dirAstro, viejo), 'utf8')));
}
// 3. Fuentes: _astro/manrope-latin-300-normal.HASH.woff2 → fuentes/manrope-latin-300-normal.woff2 (Manrope y Cormorant, solo latinas).
fs.mkdirSync(path.join(DESTINO, 'fuentes'), { recursive: true });
const fuentes = new Map();
for (const f of fs.readdirSync(dirAstro).filter((f) => /\.woff2?$/.test(f))) {
  const limpio = f.replace(/\.[^.]+(\.woff2?)$/, '$1');
  if (/^(manrope|cormorant-garamond)-latin-(ext-)?\d{3}-(normal|italic)\.woff2?$/.test(limpio)) {
    fs.copyFileSync(path.join(dirAstro, f), path.join(DESTINO, 'fuentes', limpio));
    fuentes.set(f, limpio);
  }
}

// 4. CSS: une todas las hojas en css/estilos.css (los estilos de cada componente ya vienen aislados por Astro).
const hojas = fs.readdirSync(dirAstro).filter((f) => f.endsWith('.css')).sort((a, b) => (a.startsWith('Base.') ? -1 : b.startsWith('Base.') ? 1 : a.localeCompare(b)));
let css = `/* AVORA — estilos del sitio. Generado por avora-web/scripts/exportar.mjs.\n   Para cambios permanentes edita avora-web/src y vuelve a exportar. */\n`;
for (const h of hojas) css += `\n/* ===== ${h.split('.')[0]} ===== */\n` + fs.readFileSync(path.join(dirAstro, h), 'utf8');
css = css.replace(/@font-face\s*\{[^}]*\}/g, (bloque) => (/(manrope|cormorant-garamond)-latin-(ext-)?\d{3}-(normal|italic)/.test(bloque) ? bloque : ''));
for (const [viejo, nuevo] of fuentes) css = css.replaceAll(`/_astro/${viejo}`, `/fuentes/${nuevo}`);
fs.mkdirSync(path.join(DESTINO, 'css'), { recursive: true });
fs.writeFileSync(path.join(DESTINO, 'css', 'estilos.css'), css.replace(/\n{3,}/g, '\n\n'));
fs.rmSync(dirAstro, { recursive: true, force: true });

// 5. HTML: una sola hoja de estilos y scripts con nombres nuevos.
for (const h of htmls) {
  let html = fs.readFileSync(h, 'utf8');
  let puesto = false;
  html = html.replace(/[ \t]*<link rel="stylesheet" href="\/_astro\/[^"]+\.css">\n?/g, () => (puesto ? '' : (puesto = true, '<link rel="stylesheet" href="/css/estilos.css">\n')));
  fs.writeFileSync(h, reemplazarNombres(html));
}

// 6. Configuración de despliegue que viaja con el sitio.
for (const f of ['vercel.json', 'firestore.rules', 'storage.rules', 'firebase.json', 'firestore.indexes.json']) fs.copyFileSync(f, path.join(DESTINO, f));

// 7. Backend del formulario (/api/leads) con sus contratos, para que el sitio funcione completo en Vercel.
const api = path.join(DESTINO, 'api');
fs.rmSync(api, { recursive: true, force: true });
fs.cpSync('api', api, { recursive: true });
fs.mkdirSync(path.join(api, '_contratos'), { recursive: true });
for (const f of fs.readdirSync('src/contracts')) fs.copyFileSync(path.join('src/contracts', f), path.join(api, '_contratos', f));
const procesar = path.join(api, '_lib', 'procesar.js');
fs.writeFileSync(procesar, fs.readFileSync(procesar, 'utf8').replace('../../src/contracts/validar.mjs', '../_contratos/validar.mjs'));
const dep = JSON.parse(fs.readFileSync('package.json', 'utf8')).dependencies;
fs.writeFileSync(path.join(DESTINO, 'package.json'), JSON.stringify({
  name: 'sitio-avora', private: true, type: 'module',
  description: 'Sitio estático de AVORA (somosavora.com) exportado desde avora-web.',
  scripts: { abrir: 'npx --yes serve@14.2.4 . -l 5500' },
  dependencies: { ajv: dep.ajv, 'ajv-formats': dep['ajv-formats'], 'firebase-admin': dep['firebase-admin'] },
}, null, 2) + '\n');
const vercel = JSON.parse(fs.readFileSync(path.join(DESTINO, 'vercel.json'), 'utf8'));
delete vercel.framework; vercel.cleanUrls = false;
fs.writeFileSync(path.join(DESTINO, 'vercel.json'), JSON.stringify(vercel, null, 2) + '\n');

console.log(`\n✅ Sitio exportado en ${DESTINO}\n   ${htmls.length} páginas · css/estilos.css · js/: ${[...renombres.values()].join(', ')}`);
