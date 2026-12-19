// Estudio de renders de AVORA (Beatriz). Arma cada mueble en 3D con sus medidas reales,
// materiales con textura, luz cálida, sombras suaves y oclusión ambiental, y entrega la imagen.
// Lo usa scripts/renders.mjs desde Chromium; no se carga en la web.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---------- Aleatorio con semilla (cada render sale igual siempre) ----------
let semilla = 7;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
const entre = (a, b) => a + azar() * (b - a);

// ---------- Texturas pintadas en canvas ----------
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function textura(c, rx = 1, ry = 1, color = true) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  return t;
}
function vetas(ctx, w, h, { base, veta, claro, n = 520, ondas = 1, manchas = 40 }) {
  ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
  // manchas suaves de tono
  for (let i = 0; i < manchas; i++) {
    const g = ctx.createRadialGradient(entre(0, w), entre(0, h), 0, entre(0, w), entre(0, h), entre(w * 0.1, w * 0.4));
    g.addColorStop(0, i % 2 ? veta : claro); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  ctx.globalAlpha = 1;
  // fibra vertical con ondulación
  for (let i = 0; i < n; i++) {
    let x = entre(-20, w + 20);
    const amp = entre(2, 14) * ondas, frec = entre(0.002, 0.012), fase = entre(0, 6.28);
    ctx.beginPath(); ctx.moveTo(x, 0);
    for (let y = 0; y <= h; y += 8) ctx.lineTo(x + Math.sin(y * frec + fase) * amp + Math.sin(y * frec * 3.1) * amp * 0.25, y);
    ctx.strokeStyle = azar() < 0.8 ? veta : claro;
    ctx.globalAlpha = entre(0.05, 0.2); ctx.lineWidth = entre(0.4, 2.2); ctx.stroke();
  }
  // "catedrales" ocasionales
  for (let k = 0; k < 3; k++) {
    const cx = entre(w * 0.2, w * 0.8), cy = entre(0, h);
    for (let r = 10; r < 160; r += entre(6, 14)) {
      ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.35, r * 2.2, 0, Math.PI * 0.05, Math.PI * 0.95);
      ctx.strokeStyle = veta; ctx.globalAlpha = 0.08; ctx.lineWidth = 1.4; ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
}
function texMadera(tono) {
  const [c, ctx] = lienzo(1024, 1024);
  vetas(ctx, 1024, 1024, tono);
  return textura(c);
}
function texPiso() {
  const [c, ctx] = lienzo(2048, 2048);
  const filas = 16, alto = 2048 / filas;
  for (let f = 0; f < filas; f++) {
    let x = -entre(0, 900);
    while (x < 2048) {
      const largo = entre(700, 1200);
      const [p, pc] = lienzo(Math.ceil(largo), Math.ceil(alto));
      const l = entre(-12, 12) | 0;
      vetas(pc, p.width, p.height, { base: '#' + [196 + l, 166 + l, 128 + l].map((v) => v.toString(16).padStart(2, '0')).join(''), veta: '#8F6A45', claro: '#E2C9A6', n: 60, ondas: 0.4, manchas: 0 });
      ctx.save(); ctx.translate(x, f * alto); ctx.drawImage(p, 0, 0); ctx.restore();
      ctx.fillStyle = 'rgba(70,48,30,.28)'; ctx.fillRect(x, f * alto, 1.5, alto);
      x += largo;
    }
    ctx.fillStyle = 'rgba(70,48,30,.3)'; ctx.fillRect(0, f * alto, 2048, 1.5);
  }
  // la fibra del canvas va en vertical; el piso la quiere a lo largo de la tabla
  return textura(c, 4, 4);
}
function texRuido(base, fuerza = 6) {
  const [c, ctx] = lienzo(512, 512);
  ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
  const img = ctx.getImageData(0, 0, 512, 512);
  for (let i = 0; i < img.data.length; i += 4) { const d = entre(-fuerza, fuerza); img.data[i] += d; img.data[i + 1] += d; img.data[i + 2] += d; }
  ctx.putImageData(img, 0, 0);
  return textura(c, 4, 4);
}

// ---------- Materiales ----------
const TONOS = {
  'Madera clara': { base: '#C7A27A', veta: '#8E6844', claro: '#E0C29C' },
  Nogal: { base: '#5B3F2C', veta: '#2F1F14', claro: '#7A5640' },
  Roble: { base: '#B88E62', veta: '#7D5A39', claro: '#D9B88E' },
};
const LISOS = { Blanco: '#EDEBE6', Arena: '#D6C7AE', Grafito: '#3A3937' };
const cache = {};
function acabado(nombre) {
  if (cache[nombre]) return cache[nombre];
  if (TONOS[nombre]) return (cache[nombre] = new THREE.MeshPhysicalMaterial({ map: texMadera(TONOS[nombre]), roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.5 }));
  return (cache[nombre] = new THREE.MeshPhysicalMaterial({ color: LISOS[nombre] ?? nombre, map: texRuido('#ffffff', 3), roughness: 0.48, clearcoat: 0.2, clearcoatRoughness: 0.45 }));
}
const MAT = {
  pared: () => new THREE.MeshStandardMaterial({ map: texRuido('#E9E2D8', 4), roughness: 0.95 }),
  meson: () => new THREE.MeshPhysicalMaterial({ map: texRuido('#F3F1EC', 5), roughness: 0.28, clearcoat: 0.4 }),
  manija: () => new THREE.MeshStandardMaterial({ color: '#B89B63', metalness: 1, roughness: 0.32 }),
  negro: () => new THREE.MeshStandardMaterial({ color: '#151515', metalness: 0.4, roughness: 0.25 }),
  interior: () => new THREE.MeshStandardMaterial({ color: '#E9E4DC', roughness: 0.7 }),
  planta: () => new THREE.MeshStandardMaterial({ color: '#56704A', roughness: 0.8 }),
  ceramica: () => new THREE.MeshStandardMaterial({ color: '#E7E0D5', roughness: 0.55 }),
  metal: () => new THREE.MeshStandardMaterial({ color: '#C9CCCF', metalness: 1, roughness: 0.3 }),
  tela: (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }),
  luz: () => new THREE.MeshStandardMaterial({ color: '#FFE7C2', emissive: '#FFD9A0', emissiveIntensity: 2.2 }),
};

// ---------- Piezas ----------
function caja(w, h, d, mat, x, y, z, redondeo = 0.0015) {
  const g = redondeo > 0 && Math.min(w, h, d) > redondeo * 2.5 ? new RoundedBoxGeometry(w, h, d, 2, redondeo) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
function manija(grupo, vertical, x, y, z, largo, mat) {
  const g = new THREE.Group();
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, largo, 16), mat);
  if (!vertical) barra.rotation.z = Math.PI / 2;
  barra.position.z = 0.028; barra.castShadow = true; g.add(barra);
  for (const s of [-1, 1]) {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.028, 12), mat);
    pata.rotation.x = Math.PI / 2; pata.position.set(vertical ? 0 : s * largo * 0.42, vertical ? s * largo * 0.42 : 0, 0.014); g.add(pata);
  }
  g.position.set(x, y, z); grupo.add(g);
}
function planta(x, y, z, escala = 1) {
  const g = new THREE.Group();
  const perfil = [[0, 0], [0.045, 0], [0.06, 0.04], [0.058, 0.1], [0.035, 0.16], [0.028, 0.2], [0.032, 0.21]].map(([a, b]) => new THREE.Vector2(a, b));
  const jarra = new THREE.Mesh(new THREE.LatheGeometry(perfil, 40), new THREE.MeshPhysicalMaterial({ color: '#D9CDBB', roughness: 0.75 }));
  jarra.castShadow = true; g.add(jarra);
  const rama = new THREE.MeshStandardMaterial({ color: '#7A5E45', roughness: 0.9 });
  const hojita = new THREE.MeshStandardMaterial({ color: '#B49A72', roughness: 0.9, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const largo = entre(0.28, 0.45), inc = entre(-0.35, 0.35), giro = entre(0, Math.PI * 2);
    const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.003, largo, 6), rama);
    tallo.position.y = 0.19 + largo / 2; const piv = new THREE.Group(); piv.add(tallo);
    for (let k = 0; k < 7; k++) {
      const h = new THREE.Mesh(new THREE.CircleGeometry(0.012, 10), hojita);
      h.scale.set(1, 2.2, 1); h.position.set((k % 2 ? 1 : -1) * 0.012, 0.19 + largo * (0.35 + k * 0.09), 0); h.rotation.set(entre(-0.5, 0.5), giro, (k % 2 ? -1 : 1) * 0.7);
      h.castShadow = true; piv.add(h);
    }
    piv.rotation.set(inc, giro, inc * 0.6); tallo.castShadow = true; g.add(piv);
  }
  g.position.set(x, y, z); g.scale.setScalar(escala); return g;
}
function libros(grupo, x0, x1, y, z, fondo) {
  const colores = ['#8C6A4F', '#3E4A45', '#C9B79A', '#7B4B3A', '#D8D2C6', '#2F3A44', '#A89276'];
  let x = x0;
  while (x < x1 - 0.03) {
    if (azar() < 0.18) { x += entre(0.04, 0.12); continue; }
    const w = entre(0.018, 0.04), h = entre(0.16, Math.min(0.27, fondo * 0.9 + 0.1));
    grupo.add(caja(w, h, Math.min(0.2, fondo * 0.8), MAT.tela(colores[(azar() * colores.length) | 0]), x + w / 2, y + h / 2, z, 0.002));
    x += w + 0.002;
  }
}
function jarron(x, y, z) {
  const m = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.04, 0], [0.05, 0.05], [0.035, 0.12], [0.022, 0.16], [0.026, 0.18]].map(([a, b]) => new THREE.Vector2(a, b)), 32), MAT.ceramica());
  m.position.set(x, y, z); m.castShadow = true; return m;
}

// ---------- Mueble del catálogo con sus medidas ----------
export function construirMueble(m, nombreAcabado) {
  const g = new THREE.Group();
  const W = m.medidas.ancho / 100, H = m.medidas.alto / 100, D = m.medidas.fondo / 100;
  const cuerpo = acabado(nombreAcabado), frente = acabado(nombreAcabado), mm = MAT.manija();
  const esp = 0.018, hueco = 0.003;
  const baseCocina = m.categoria === 'cocina' && !m.pared && H < 1;
  let y0 = 0;
  if (m.pared) y0 = m.id.startsWith('superior') ? 1.45 : m.id === 'repisa-cocina' ? 1.35 : m.id === 'escritorio-flotante' ? 0.55 : 0.4;
  const zocalo = !m.pared && m.categoria !== 'habitacion' || m.id.startsWith('closet') || m.id === 'comoda-4-cajones' ? 0.08 : 0;
  const yb = y0 + zocalo;
  const hc = H - zocalo - (baseCocina ? 0.03 : 0);
  if (zocalo) g.add(caja(W - 0.04, zocalo, D - 0.06, acabado('Grafito'), W / 2, y0 + zocalo / 2, (D - 0.06) / 2));
  if (m.id === 'mesa-de-noche') { for (const sx of [0.03, W - 0.03]) for (const sz of [0.05, D - 0.05]) g.add(caja(0.018, 0.12, 0.018, mm, sx, 0.06, sz, 0)); }
  const ybMesa = m.id === 'mesa-de-noche' ? 0.12 : 0;
  const yc = yb + ybMesa, hcc = hc - ybMesa;
  const zf = D + esp / 2;
  const abierto = !m.puertas && !m.cajones;

  if (abierto) {
    // repisa o biblioteca: laterales, techo, piso, fondo y entrepaños con objetos
    const n = m.entrepanos ?? 0;
    g.add(caja(esp, hcc, D, cuerpo, esp / 2, yc + hcc / 2, D / 2));
    g.add(caja(esp, hcc, D, cuerpo, W - esp / 2, yc + hcc / 2, D / 2));
    g.add(caja(W, esp, D, cuerpo, W / 2, yc + esp / 2, D / 2));
    g.add(caja(W, esp, D, cuerpo, W / 2, yc + hcc - esp / 2, D / 2));
    g.add(caja(W - 2 * esp, hcc - 2 * esp, 0.006, cuerpo, W / 2, yc + hcc / 2, 0.003, 0));
    const paso = (hcc - esp) / (n + 1);
    for (let i = 1; i <= n; i++) g.add(caja(W - 2 * esp, esp, D - 0.01, cuerpo, W / 2, yc + i * paso + esp / 2, D / 2));
    for (let i = 0; i <= n; i++) {
      const yy = yc + esp + i * paso;
      if (paso > 0.2) {
        if (i % 3 === 1) { g.add(jarron(W * 0.75, yy, D / 2)); libros(g, esp + 0.02, W * 0.55, yy, D / 2, D); }
        else if (i % 3 === 2) { g.add(planta(W * 0.3, yy, D / 2, 0.7)); libros(g, W * 0.5, W - esp - 0.02, yy, D / 2, D); }
        else libros(g, esp + 0.02, W - esp - 0.02, yy, D / 2, D);
      } else {
        // repisa baja: frascos
        for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 24), new THREE.MeshPhysicalMaterial({ color: '#E8E2D6', roughness: 0.15, transmission: 0.6, thickness: 0.02 })); f.position.set(0.12 + k * (W - 0.24) / 3, yy + 0.05 + esp, D / 2); f.castShadow = true; g.add(f); }
      }
    }
  } else {
    g.add(caja(W, hcc, D, cuerpo, W / 2, yc + hcc / 2, D / 2));
    const torre = m.id === 'torre-microondas';
    const puertas = m.puertas ?? 0, cajones = m.cajones ?? 0;
    let altoCaj = puertas ? Math.min(hcc * 0.38, cajones * 0.24) : hcc;
    if (m.id.startsWith('closet')) altoCaj = cajones ? 0.5 : 0;
    if (torre) altoCaj = 0.34;
    const nicho = torre ? 0.42 : 0;
    const zonaP = cajones ? hcc - altoCaj - nicho : hcc;
    // cajones abajo
    if (cajones) {
      const ch = altoCaj / (m.id.startsWith('closet') ? 2 : cajones);
      const filas = m.id.startsWith('closet') ? 2 : cajones;
      for (let i = 0; i < filas; i++) {
        const yy = yc + i * ch + ch / 2;
        g.add(caja(W - hueco * 2, ch - hueco * 2, esp, frente, W / 2, yy, zf));
        manija(g, false, W / 2, yy + ch * 0.22, zf, Math.min(0.22, W * 0.4), mm);
      }
    }
    // nicho abierto con microondas
    if (nicho) {
      const yn = yc + altoCaj;
      g.add(caja(W - 2 * esp, nicho - esp, D - 0.02, MAT.interior(), W / 2, yn + nicho / 2, D / 2 - 0.01 + 0.001, 0));
      const mw = new THREE.Group();
      mw.add(caja(W - 0.08, 0.3, D * 0.75, MAT.metal(), 0, 0.15, 0, 0.006));
      mw.add(caja((W - 0.08) * 0.68, 0.22, 0.004, MAT.negro(), -(W - 0.08) * 0.13, 0.15, D * 0.375 + 0.002, 0));
      mw.position.set(W / 2, yn + esp, D * 0.55); g.add(mw);
    }
    // puertas arriba
    if (puertas) {
      const pw = W / puertas, yp = yc + (cajones ? altoCaj + nicho : 0) + zonaP / 2;
      for (let i = 0; i < puertas; i++) {
        g.add(caja(pw - hueco * 2, zonaP - hueco * 2, esp, frente, i * pw + pw / 2, yp, zf));
        const lado = puertas === 1 ? 1 : i % 2 === 0 ? 1 : -1;
        const hx = i * pw + pw / 2 + lado * (pw / 2 - 0.045);
        const hy = m.pared ? yc + 0.09 : baseCocina ? yc + zonaP - 0.1 : yp;
        manija(g, true, hx, hy, zf, Math.min(0.32, zonaP * 0.28), mm);
      }
    }
  }
  if (baseCocina) {
    g.add(caja(W + 0.02, 0.03, D + 0.025, MAT.meson(), W / 2, y0 + H - 0.015, (D + 0.025) / 2, 0.003));
    if (m.id === 'inferior-lavaplatos') {
      const poceta = caja(0.5, 0.012, 0.36, MAT.metal(), W / 2, y0 + H + 0.001, D / 2, 0.01); g.add(poceta);
      const grifo = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 12, 32, Math.PI), MAT.metal());
      grifo.position.set(W / 2, y0 + H + 0.12, 0.06); grifo.castShadow = true; g.add(grifo);
      g.add(caja(0.025, 0.12, 0.025, MAT.metal(), W / 2 - 0.12, y0 + H + 0.06, 0.06, 0.005));
    } else g.add(planta(W * 0.78, y0 + H, D * 0.45, 0.9));
  }
  if (m.id === 'mesa-de-noche' || m.id === 'mesa-de-noche-flotante') {
    const top = y0 + H;
    const lampara = new THREE.Group();
    lampara.add(caja(0.07, 0.02, 0.07, MAT.ceramica(), 0, 0.01, 0, 0.005));
    const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 12), MAT.manija()); tubo.position.y = 0.13; lampara.add(tubo);
    const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.12, 32, 1, true), MAT.tela('#EFE6D6')); pant.position.y = 0.27; pant.material.side = THREE.DoubleSide; lampara.add(pant);
    lampara.position.set(W * 0.35, top, D * 0.5); lampara.traverse((o) => { o.castShadow = true; }); g.add(lampara);
    libros(g, W * 0.6, W * 0.9, top, D * 0.5, 0.15);
  }
  if (m.id === 'escritorio-flotante') {
    const top = y0 + H;
    const laptop = new THREE.Group();
    laptop.add(caja(0.32, 0.012, 0.22, MAT.metal(), 0, 0.006, 0, 0.004));
    const pant = caja(0.32, 0.21, 0.008, MAT.metal(), 0, 0.11, -0.11, 0.004); pant.rotation.x = -0.25; laptop.add(pant);
    laptop.position.set(W * 0.4, top, D * 0.55); g.add(laptop);
    g.add(planta(W * 0.85, top, D * 0.4, 0.8));
  }
  return { grupo: g, alto: y0 + H, base: y0, W, D };
}

// ---------- Escenas de ambientes ----------
export function construirEscena(nombre) {
  const g = new THREE.Group();
  const nogal = acabado('Nogal'), arena = acabado('Arena'), grafito = acabado('Grafito'), mm = MAT.manija();
  if (nombre === 'entretenimiento') {
    // panel de listones en nogal, mueble flotante con cajones, TV y repisas
    const ancho = 2.2;
    for (let i = 0; i < 30; i++) g.add(caja(0.045, 2.5, 0.025, nogal, 0.6 + i * (ancho / 30) + 0.0225, 1.25, 0.0125, 0.002));
    g.add(caja(2.6, 0.32, 0.42, grafito, 1.7, 0.48, 0.21));
    for (let i = 0; i < 3; i++) { const x = 0.4 + 0.433 + i * 0.866; g.add(caja(0.86, 0.31, 0.018, nogal, x, 0.48, 0.429)); }
    g.add(caja(2.6, 0.006, 0.006, MAT.luz(), 1.7, 0.315, 0.38, 0));
    const tv = new THREE.Group();
    tv.add(caja(1.45, 0.83, 0.035, MAT.negro(), 0, 0, 0, 0.004));
    const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.8), new THREE.MeshPhysicalMaterial({ color: '#0d0f12', roughness: 0.08, clearcoat: 1 }));
    pantalla.position.z = 0.0181; tv.add(pantalla);
    tv.position.set(1.7, 1.35, 0.06); g.add(tv);
    g.add(caja(0.5, 0.025, 0.25, nogal, 3.25, 1.2, 0.125)); g.add(caja(0.5, 0.025, 0.25, nogal, 3.25, 1.6, 0.125));
    g.add(jarron(3.15, 1.2125, 0.12)); libros(g, 3.05, 3.45, 1.6125, 0.12, 0.2);
    g.add(planta(0.15, 0, 0.35, 2.2));
    // sofá insinuado en primer plano
    const sofa = new THREE.Group();
    sofa.add(caja(2.0, 0.42, 0.9, MAT.tela('#8E8A84'), 0, 0.21, 0, 0.05));
    sofa.add(caja(2.0, 0.42, 0.22, MAT.tela('#8E8A84'), 0, 0.55, -0.34, 0.05));
    sofa.position.set(1.2, 0, 3.2); sofa.rotation.y = Math.PI; g.add(sofa);
    return { grupo: g, objetivo: new THREE.Vector3(1.75, 0.95, 0), ancho: 3.7, alto: 2.3, yaw: -0.32, dist: 1.15 };
  }
  if (nombre === 'escritorio') {
    // escritorio flotante en nogal, cajonera y biblioteca arena con repisas
    g.add(caja(1.6, 0.035, 0.55, nogal, 1.0, 0.75, 0.275));
    g.add(caja(0.45, 0.6, 0.5, arena, 1.55, 0.3, 0.25));
    for (let i = 0; i < 3; i++) { g.add(caja(0.44, 0.19, 0.018, arena, 1.55, 0.1 + i * 0.2, 0.509)); manija(g, false, 1.55, 0.14 + i * 0.2, 0.509, 0.16, mm); }
    for (let i = 0; i < 3; i++) { const y = 1.2 + i * 0.36; g.add(caja(1.6, 0.025, 0.26, nogal, 1.0, y, 0.13)); libros(g, 0.25 + (i % 2) * 0.5, 1.2 + (i % 2) * 0.5, y + 0.0125, 0.13, 0.24); if (i === 1) g.add(planta(0.4, y + 0.0125, 0.13, 0.75)); }
    g.add(caja(1.6, 0.006, 0.006, MAT.luz(), 1.0, 1.185, 0.2, 0));
    const laptop = new THREE.Group();
    laptop.add(caja(0.33, 0.012, 0.23, MAT.metal(), 0, 0.006, 0, 0.004));
    const pant = caja(0.33, 0.22, 0.008, MAT.metal(), 0, 0.11, -0.11, 0.004); pant.rotation.x = -0.28; laptop.add(pant);
    laptop.position.set(0.8, 0.7675, 0.3); g.add(laptop);
    g.add(planta(1.65, 0.6, 0.25, 0.9));
    return { grupo: g, objetivo: new THREE.Vector3(1.0, 0.95, 0.2), ancho: 2.3, alto: 2.1, yaw: -0.38, dist: 1.2 };
  }
  // personalizado: mueble de pared a pared con torres arena y nicho central en nogal iluminado
  const W = 3.2, H = 2.4, D = 0.45;
  g.add(caja(0.8, H, D, arena, 0.4, H / 2, D / 2)); g.add(caja(0.8, H, D, arena, W - 0.4, H / 2, D / 2));
  for (const x of [0.2, 0.6, W - 0.6, W - 0.2]) { g.add(caja(0.397, H - 0.006, 0.018, arena, x, H / 2, D + 0.009)); manija(g, true, x + (x < W / 2 ? (x < 0.4 ? 0.15 : -0.15) : (x < W - 0.4 ? 0.15 : -0.15)), 1.05, D + 0.009, 0.4, mm); }
  const nx0 = 0.8, nw = W - 1.6;
  g.add(caja(nw, H, 0.02, nogal, W / 2, H / 2, 0.01, 0));
  g.add(caja(nw, 0.5, D, nogal, W / 2, 0.25, D / 2));
  g.add(caja(nw / 2 - 0.004, 0.48, 0.018, nogal, nx0 + nw / 4, 0.25, D + 0.009)); g.add(caja(nw / 2 - 0.004, 0.48, 0.018, nogal, nx0 + nw * 0.75, 0.25, D + 0.009));
  for (const y of [1.1, 1.55, 2.0]) { g.add(caja(nw, 0.03, 0.32, nogal, W / 2, y, 0.16)); g.add(caja(nw - 0.04, 0.006, 0.006, MAT.luz(), W / 2, y - 0.018, 0.28, 0)); }
  g.add(caja(nw, 0.04, 0.45, nogal, W / 2, H - 0.02, 0.225));
  libros(g, nx0 + 0.1, nx0 + 0.8, 1.115, 0.16, 0.3); g.add(jarron(nx0 + 1.2, 1.115, 0.16));
  g.add(planta(nx0 + 0.4, 1.565, 0.16, 0.8)); libros(g, nx0 + 0.8, nx0 + 1.5, 1.565, 0.16, 0.3);
  libros(g, nx0 + 0.15, nx0 + 0.6, 2.015, 0.16, 0.3); g.add(jarron(nx0 + 1.1, 2.015, 0.16));
  g.add(planta(nx0 + 0.3, 0.5, 0.25, 1.0)); g.add(jarron(nx0 + 1.3, 0.5, 0.25));
  return { grupo: g, objetivo: new THREE.Vector3(W / 2, 1.15, 0.2), ancho: W + 0.5, alto: H + 0.2, yaw: -0.28, dist: 1.15 };
}

// ---------- Cuarto, luces, cámara y render ----------
export async function renderizar({ tipo, mueble, acabadoNombre, escena, ancho = 1600, alto = 1200 }) {
  semilla = 7;
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(ancho, alto, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.98;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.4;
  scene.background = new THREE.Color('#EFE9E1');

  // cuarto: piso de madera, pared, guardaescoba y pared lateral
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshPhysicalMaterial({ map: texPiso(), roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4 }));
  piso.material.map.rotation = Math.PI / 2; piso.material.map.center.set(0.5, 0.5);
  piso.rotation.x = -Math.PI / 2; piso.position.set(2, 0, 4); piso.receiveShadow = true; scene.add(piso);
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), MAT.pared()); pared.position.set(2, 3, 0); pared.receiveShadow = true; scene.add(pared);
  const lateral = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), MAT.pared()); lateral.rotation.y = Math.PI / 2; lateral.position.set(-1.4, 3, 4); lateral.receiveShadow = true; scene.add(lateral);
  scene.add(caja(14, 0.08, 0.012, new THREE.MeshStandardMaterial({ color: '#F4F1EC', roughness: 0.6 }), 2, 0.04, 0.006, 0));

  let objetivo, w, h, yaw, factor = 1.3;
  if (tipo === 'mueble') {
    const r = construirMueble(mueble, acabadoNombre);
    r.grupo.position.x = -r.W / 2; scene.add(r.grupo);
    const bajo = r.base > 0.3 ? r.base - 0.15 : 0;
    objetivo = new THREE.Vector3(0, (bajo + r.alto) / 2 + 0.02, r.D / 2);
    w = r.W + 0.5; h = r.alto - bajo + 0.35; yaw = -0.42;
    if (r.alto > 1.8) factor = 1.18;
  } else {
    const r = construirEscena(escena);
    scene.add(r.grupo); objetivo = r.objetivo; w = r.ancho; h = r.alto; yaw = r.yaw; factor = r.dist;
  }

  // luz de ventana cálida desde la izquierda + relleno suave
  const sol = new THREE.DirectionalLight('#FFE3C4', 2.6);
  sol.position.set(objetivo.x - 3.2, 3.6, 3.4); sol.target.position.copy(objetivo); scene.add(sol, sol.target);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 9; sol.shadow.blurSamples = 20; sol.shadow.bias = -0.0004;
  const sc = sol.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sc.near = 0.5; sc.far = 12;
  scene.add(new THREE.HemisphereLight('#FFF6EC', '#C7B192', 0.55));
  const relleno = new THREE.DirectionalLight('#E8EEF5', 0.35); relleno.position.set(objetivo.x + 4, 2, 5); scene.add(relleno);

  const camara = new THREE.PerspectiveCamera(30, ancho / alto, 0.05, 50);
  const vfov = THREE.MathUtils.degToRad(camara.fov);
  const dist = Math.max(h / (2 * Math.tan(vfov / 2)), w / (2 * Math.tan(vfov / 2) * camara.aspect)) * factor;
  camara.position.set(objetivo.x + Math.sin(-yaw) * dist, objetivo.y + 0.18 * dist * 0.35, objetivo.z + Math.cos(yaw) * dist);
  camara.lookAt(objetivo);

  const composer = new EffectComposer(renderer);
  composer.setSize(ancho, alto);
  composer.addPass(new RenderPass(scene, camara));
  const ao = new GTAOPass(scene, camara, ancho, alto);
  ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1.1, samples: 16 });
  ao.blendIntensity = 0.85;
  composer.addPass(ao);
  composer.addPass(new OutputPass());
  composer.render();
  await new Promise((r) => requestAnimationFrame(r));
  composer.render();
  return renderer.domElement.toDataURL('image/png');
}
