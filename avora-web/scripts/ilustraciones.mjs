// Genera las ilustraciones conceptuales (SVG) de la web. Son PROVISIONALES:
// se reemplazan por fotos y renders reales de AVORA cuando existan.
import fs from 'node:fs';
const C = { muro: '#EFE8DC', muro2: '#E7DED0', piso: '#D9C9AE', piso2: '#CDBB9E', arena: '#E8DCC8', beige: '#D9C9AE', greige: '#B8AFA3', madera: '#A47C5B', madera2: '#8E6A4C', grafito: '#3B3936', grafito2: '#2E2E2C', dorado: '#B89B63', blanco: '#FAF7F2', piedra: '#F3EEE6', verde: '#7C8B6A', verde2: '#62714F', sombra: 'rgba(46,46,44,.12)' };
const r = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const l = (x1, y1, x2, y2, s, w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round"/>`;
const c = (x, y, rr, f) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${f}"/>`;
const base = (titulo, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" role="img" aria-label="${titulo}">
<title>${titulo}</title>
<defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.piso}"/><stop offset="1" stop-color="${C.piso2}"/></linearGradient>
<linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.muro}"/><stop offset="1" stop-color="${C.muro2}"/></linearGradient>
<linearGradient id="luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
${r(0, 0, 1200, 720, 'url(#m)')}${r(0, 720, 1200, 80, 'url(#p)')}${r(0, 712, 1200, 8, C.beige)}
${cuerpo}</svg>`;
const planta = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${r(-22, 0, 44, 46, C.blanco, 'rx="6"')}<path d="M0 0 C-40 -40 -50 -80 -20 -110 C-10 -70 -5 -40 0 0Z" fill="${C.verde}"/><path d="M0 0 C30 -50 50 -70 40 -120 C10 -90 2 -50 0 0Z" fill="${C.verde2}"/><path d="M0 0 C-10 -50 0 -90 10 -130 C20 -80 10 -40 0 0Z" fill="${C.verde}"/></g>`;
const lampara = (x, largo = 150) => `${l(x, 0, x, largo, C.grafito2, 2)}<path d="M${x - 34} ${largo + 34} L${x - 18} ${largo} L${x + 18} ${largo} L${x + 34} ${largo + 34}Z" fill="${C.dorado}"/><ellipse cx="${x}" cy="${largo + 40}" rx="60" ry="10" fill="#fff" opacity=".35"/>`;
const puertas = (x, y, w, h, n, f, manija = C.dorado, vertical = true) => {
  let s = ''; const pw = w / n;
  for (let i = 0; i < n; i++) {
    s += r(x + i * pw + 2, y + 2, pw - 4, h - 4, f, 'rx="3"');
    const hx = x + i * pw + (i % 2 ? 16 : pw - 16);
    s += vertical ? l(hx, y + h * 0.35, hx, y + h * 0.6, manija, 4) : l(x + i * pw + pw * 0.35, y + 18, x + i * pw + pw * 0.65, y + 18, manija, 4);
  }
  return s;
};
const cajones = (x, y, w, h, n, f) => { let s = ''; const ch = h / n; for (let i = 0; i < n; i++) { s += r(x + 2, y + i * ch + 2, w - 4, ch - 4, f, 'rx="3"'); s += l(x + w * 0.35, y + i * ch + 16, x + w * 0.65, y + i * ch + 16, C.dorado, 4); } return s; };

const out = {
  'cocina.svg': base('Ilustración conceptual de cocina integral a medida en tonos arena y grafito', [
    r(150, 380, 900, 95, C.piedra), // salpicadero
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => l(150 + i * 100, 380, 150 + i * 100, 475, C.muro2, 1)),
    puertas(150, 130, 520, 230, 4, C.arena, C.dorado, true).replaceAll('y1="211"', 'y1="300"'),
    r(670, 130, 380, 230, C.madera, 'rx="3"'), r(690, 210, 340, 8, C.madera2), r(690, 290, 340, 8, C.madera2),
    r(712, 166, 40, 44, C.blanco, 'rx="4"'), r(762, 176, 34, 34, C.greige, 'rx="4"'), r(900, 246, 90, 44, C.blanco, 'rx="4"'), c(740, 272, 16, C.dorado),
    r(130, 475, 940, 26, C.piedra), r(130, 499, 940, 6, C.greige),
    puertas(150, 505, 300, 205, 2, C.grafito), cajones(450, 505, 200, 205, 3, C.grafito), puertas(650, 505, 400, 205, 2, C.grafito),
    r(330, 466, 150, 10, C.greige, 'rx="4"'), `<path d="M400 466 L400 410 Q400 396 414 396 L436 396" fill="none" stroke="${C.grafito2}" stroke-width="6" stroke-linecap="round"/>`,
    r(760, 469, 180, 8, C.grafito2, 'rx="3"'), c(800, 470, 3, C.greige), c(900, 470, 3, C.greige),
    planta(220, 430, 0.5), r(980, 430, 36, 46, C.blanco, 'rx="6"'), r(1020, 445, 24, 31, C.dorado, 'rx="4"'),
    lampara(420, 60), lampara(780, 60), r(0, 0, 1200, 720, 'url(#luz)', 'opacity=".25"'),
  ].join('')),
  'closet.svg': base('Ilustración conceptual de clóset de pared a pared con distribución interior', [
    r(140, 90, 920, 620, C.beige, 'rx="4"'),
    r(150, 100, 300, 600, C.blanco), l(170, 160, 430, 160, C.greige, 6),
    ...['#C9B79C', C.grafito, '#D8CFC2', C.madera, '#9AA38B', '#E3D7C3', C.greige].map((col, i) => `<path d="M${185 + i * 34} 160 l-14 22 v150 h28 v-150 z" fill="${col}"/>`),
    r(160, 380, 280, 8, C.beige), ...[0, 1, 2].map((i) => r(170 + i * 90, 340, 70, 40, [C.arena, C.greige, C.madera][i], 'rx="4"')),
    cajones(150, 540, 300, 160, 3, C.arena),
    r(460, 100, 290, 600, C.blanco), ...[200, 300, 400].map((y) => r(470, y, 270, 8, C.beige)),
    ...[0, 1, 2, 3].map((i) => r(485 + i * 60, 150, 48, 50, [C.greige, C.arena, C.madera, C.beige][i], 'rx="5"')),
    ...[0, 1, 2, 3, 4].map((i) => r(480 + i * 52, 262, 44, 38, ['#E3D7C3', C.greige, '#C9B79C', C.arena, C.grafito][i], 'rx="3"')),
    ...[0, 1, 2].map((i) => `<path d="M${500 + i * 80} 400 l14 -40 h40 l14 40z" fill="${[C.grafito, C.madera, C.greige][i]}"/>`),
    l(480, 450, 730, 450, C.greige, 6), ...[0, 1, 2, 3].map((i) => `<path d="M${505 + i * 60} 450 l-12 18 v120 h24 v-120 z" fill="${[C.madera, '#D8CFC2', C.grafito, '#C9B79C'][i]}"/>`),
    puertas(760, 100, 290, 600, 2, C.arena),
    lampara(600, 30),
  ].join('')),
  'entretenimiento.svg': base('Ilustración conceptual de centro de entretenimiento con panel de madera y mueble flotante', [
    r(330, 110, 540, 520, C.madera), ...Array.from({ length: 17 }, (_, i) => r(342 + i * 31, 110, 6, 520, C.madera2, 'opacity=".55"')),
    r(410, 230, 380, 215, C.grafito2, 'rx="6"'), r(420, 240, 360, 195, '#3F3D3A', 'rx="3"'), r(420, 240, 360, 80, '#fff', 'opacity=".05"'),
    r(170, 520, 860, 110, C.arena, 'rx="4"'), cajones(170, 520, 200, 110, 1, C.arena), puertas(370, 520, 460, 110, 4, C.arena, C.dorado, false), cajones(830, 520, 200, 110, 1, C.arena),
    `<ellipse cx="600" cy="690" rx="430" ry="14" fill="${C.sombra}"/>`,
    r(170, 330, 140, 10, C.madera), r(890, 330, 140, 10, C.madera), r(195, 270, 28, 60, C.dorado, 'rx="4"'), r(232, 290, 50, 40, C.greige, 'rx="4"'),
    planta(960, 284, 0.4), planta(1100, 664, 0.9), c(1100, 664, 0, C.blanco),
  ].join('')),
  'escritorio.svg': base('Ilustración conceptual de escritorio flotante con estantería para apartamento pequeño', [
    ...[180, 290, 400].map((y) => r(260, y, 680, 12, C.madera)), r(250, 160, 10, 270, C.madera2), r(940, 160, 10, 270, C.madera2),
    ...[0, 1, 2, 3, 4, 5].map((i) => r(290 + i * 26, 128, 20, 52, [C.grafito, C.greige, C.arena, C.dorado, C.madera, C.beige][i], 'rx="2"')),
    planta(800, 240, 0.4), r(520, 245, 70, 45, C.blanco, 'rx="4"'), ...[0, 1, 2, 3].map((i) => r(660 + i * 24, 350, 18, 50, [C.beige, C.grafito, C.greige, C.arena][i], 'rx="2"')),
    r(220, 470, 760, 22, C.arena), cajones(760, 492, 220, 120, 2, C.arena),
    r(430, 380, 260, 165, C.grafito2, 'rx="8"').replace('y="380"', 'y="330"'), r(440, 340, 240, 130, '#4A4743', 'rx="4"'), r(545, 475, 30, 0, C.grafito2), r(520, 462, 80, 8, C.grafito2, 'rx="3"'),
    `<path d="M300 470 L300 400 L340 360" fill="none" stroke="${C.grafito2}" stroke-width="5"/><path d="M325 345 l40 10 l-10 30z" fill="${C.dorado}"/>`,
    `<path d="M470 560 h170 l-10 60 h-150z" fill="${C.greige}"/>`, r(480, 620, 10, 92, C.grafito2), r(620, 620, 10, 92, C.grafito2), r(460, 520, 190, 44, C.beige, 'rx="10"'),
    `<ellipse cx="600" cy="712" rx="380" ry="10" fill="${C.sombra}"/>`,
  ].join('')),
  'personalizado.svg': base('Ilustración conceptual de mueble de entrada personalizado con banca y zapatero', [
    r(260, 120, 300, 360, C.blanco, 'rx="150"').replace('rx="150"', 'rx="150" ry="150"'), r(276, 136, 268, 328, '#E9E4DC', 'rx="134"'),
    r(640, 120, 340, 12, C.madera), ...[0, 1, 2, 3].map((i) => r(660 + i * 75, 160 + (i % 2) * 8, 6, 60, C.dorado)), `<path d="M680 230 q15 70 0 140 h40 q-15 -70 0 -140z" fill="${C.greige}"/>`, `<path d="M830 230 q10 80 0 160 h46 q-10 -80 0 -160z" fill="${C.madera}"/>`,
    r(180, 500, 840, 30, C.madera), r(180, 530, 840, 170, C.arena), puertas(180, 530, 840, 170, 6, C.arena, C.dorado, false),
    r(240, 470, 120, 30, C.beige, 'rx="10"'), r(380, 474, 90, 26, C.greige, 'rx="10"'), planta(940, 454, 0.45),
    `<ellipse cx="600" cy="712" rx="440" ry="10" fill="${C.sombra}"/>`, lampara(780, 20),
  ].join('')),
  'ambiente.svg': base('Ilustración conceptual de sala comedor contemporánea en un apartamento pequeño', [
    r(80, 120, 360, 420, '#DCE3E4', 'rx="4"'), r(80, 120, 360, 420, 'url(#luz)'), l(260, 120, 260, 540, C.blanco, 10), l(80, 330, 440, 330, C.blanco, 10), r(70, 540, 380, 14, C.blanco),
    r(520, 200, 560, 10, C.madera), r(540, 160, 40, 40, C.greige, 'rx="4"'), r(600, 150, 26, 50, C.dorado, 'rx="4"'), planta(1020, 156, 0.35),
    `<path d="M520 520 h520 a20 20 0 0 1 20 20 v110 h-560 v-110 a20 20 0 0 1 20 -20z" fill="${C.greige}"/>`, r(500, 560, 600, 90, '#C8BFB3', 'rx="18"'), r(540, 470, 150, 80, C.arena, 'rx="16"'), r(890, 470, 150, 80, C.beige, 'rx="16"'),
    r(520, 650, 12, 50, C.grafito2), r(1068, 650, 12, 50, C.grafito2),
    `<ellipse cx="300" cy="690" rx="150" ry="20" fill="${C.madera}"/>`, r(296, 620, 8, 70, C.grafito2), `<ellipse cx="300" cy="620" rx="110" ry="14" fill="${C.madera}"/>`, planta(300, 560, 0.35),
    `<ellipse cx="780" cy="712" rx="330" ry="10" fill="${C.sombra}"/>`, lampara(300, 260),
  ].join('')),
};
for (const [n, svg] of Object.entries(out)) fs.writeFileSync(`public/img/${n}`, svg);
console.log('Ilustraciones:', Object.keys(out).join(', '));
