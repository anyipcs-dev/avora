// Beatriz · Escena 3D conceptual de una cocina integral a medida (Three.js).
import * as THREE from 'three';

const COL = { muro: 0xefe8dc, piso: 0xd9c9ae, arena: 0xe8dccb, grafito: 0x3b3936, madera: 0xa47c5b, piedra: 0xf3eee6, dorado: 0xb89b63, blanco: 0xfaf7f2, verde: 0x7c8b6a };

export function montarCocina3D(cont) {
  const ancho = () => cont.clientWidth, alto = () => cont.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(ancho(), alto());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute('aria-label', 'Modelo 3D conceptual de cocina integral; arrastra para girar');
  renderer.domElement.setAttribute('role', 'img');

  const escena = new THREE.Scene();
  escena.background = new THREE.Color(COL.muro);
  const camara = new THREE.PerspectiveCamera(32, ancho() / alto(), 0.1, 100);

  escena.add(new THREE.HemisphereLight(0xfff8ee, 0xcbb89a, 1.6));
  const sol = new THREE.DirectionalLight(0xfff1dc, 2.2);
  sol.position.set(4, 7, 6); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
  escena.add(sol);

  const mat = (color, rough = 0.75, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const caja = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; escena.add(o); return o; };

  // Recinto
  caja(9, 0.1, 6, mat(COL.piso, 0.9), 0, -0.05, 0.5);
  caja(9, 4, 0.1, mat(COL.muro, 1), 0, 2, -1.05);
  caja(0.1, 4, 6, mat(COL.muro, 1), -4.5, 2, 0.5);

  const grafito = mat(COL.grafito, 0.55), arena = mat(COL.arena, 0.7), madera = mat(COL.madera, 0.6), piedra = mat(COL.piedra, 0.35), dorado = mat(COL.dorado, 0.35, 0.8);
  // Muebles inferiores (L)
  for (let i = 0; i < 5; i++) {
    caja(0.78, 0.82, 0.6, grafito, -3.6 + i * 0.8, 0.51, -0.7);
    caja(0.3, 0.025, 0.025, dorado, -3.6 + i * 0.8, 0.82, -0.39);
  }
  for (let i = 0; i < 3; i++) {
    caja(0.6, 0.82, 0.78, grafito, -4.15, 0.51, 0.1 + i * 0.8);
    caja(0.025, 0.025, 0.3, dorado, -3.84, 0.82, 0.1 + i * 0.8);
  }
  caja(0.1, 0.1, 4.2, mat(COL.grafito, 0.9), -4.15, 0.05, 0.6).visible = false;
  // Mesón
  caja(4.1, 0.06, 0.66, piedra, -2, 0.95, -0.7);
  caja(0.66, 0.06, 2.4, piedra, -4.15, 0.95, 0.6);
  // Salpicadero
  caja(4.1, 0.6, 0.02, mat(0xe6ddcf, 0.4), -2, 1.28, -0.99);
  // Superiores
  for (let i = 0; i < 4; i++) {
    caja(0.78, 0.9, 0.36, arena, -3.6 + i * 0.8, 2.1, -0.82);
    caja(0.025, 0.25, 0.025, dorado, -3.32 + i * 0.8, 1.78, -0.63);
  }
  // Repisa de madera abierta + objetos
  caja(0.78, 0.04, 0.3, madera, -0.4, 1.9, -0.85);
  caja(0.78, 0.04, 0.3, madera, -0.4, 2.35, -0.85);
  caja(0.16, 0.2, 0.16, mat(COL.blanco, 0.5), -0.6, 2.02, -0.85);
  caja(0.12, 0.28, 0.12, dorado, -0.3, 2.06, -0.85);
  // Isla
  caja(1.6, 0.86, 0.8, madera, -1.6, 0.53, 1.3);
  caja(1.75, 0.06, 0.95, piedra, -1.6, 0.99, 1.3);
  // Taburetes
  for (const x of [-2.1, -1.1]) {
    caja(0.36, 0.05, 0.36, arena, x, 0.7, 2.05);
    for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) caja(0.03, 0.7, 0.03, grafito, x + dx, 0.35, 2.05 + dz);
  }
  // Grifo y estufa
  const grifo = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.015, 8, 24, Math.PI), dorado);
  grifo.position.set(-2.4, 1.12, -0.8); escena.add(grifo);
  caja(0.6, 0.02, 0.45, mat(0x1f1e1c, 0.2, 0.3), -0.8, 0.99, -0.7);
  // Lámparas colgantes
  for (const x of [-2.1, -1.1]) {
    caja(0.01, 1.2, 0.01, grafito, x, 3.4, 1.3);
    const pantalla = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 24, 1, true), dorado);
    pantalla.position.set(x, 2.72, 1.3); escena.add(pantalla);
    const luz = new THREE.PointLight(0xffd9a0, 0.6, 3); luz.position.set(x, 2.6, 1.3); escena.add(luz);
  }
  // Planta
  const maceta = caja(0.18, 0.2, 0.18, mat(COL.blanco), -3.9, 1.08, 1.4);
  for (let i = 0; i < 6; i++) {
    const hoja = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat(COL.verde, 0.9));
    hoja.scale.set(0.6, 1.4, 0.3); hoja.position.set(-3.9 + Math.cos(i) * 0.08, 1.35 + (i % 3) * 0.07, 1.4 + Math.sin(i) * 0.08);
    hoja.rotation.z = (i - 3) * 0.25; escena.add(hoja);
  }
  void maceta;

  // Cámara orbital suave
  const objetivo = new THREE.Vector3(-1.6, 1.25, 0.3);
  let angulo = 0.55, anguloObj = 0.55, arrastrando = false, x0 = 0;
  const radio = 7.2;
  const posicionar = () => { camara.position.set(objetivo.x + Math.sin(angulo) * radio, 2.9, objetivo.z + Math.cos(angulo) * radio); camara.lookAt(objetivo); };
  const lim = (a) => Math.max(-0.1, Math.min(1.1, a));
  const el = renderer.domElement;
  el.addEventListener('pointerdown', (e) => { arrastrando = true; x0 = e.clientX; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', (e) => { if (!arrastrando) return; anguloObj = lim(anguloObj - (e.clientX - x0) * 0.004); x0 = e.clientX; });
  el.addEventListener('pointerup', () => { arrastrando = false; el.style.cursor = 'grab'; });

  cont.appendChild(el);
  cont.querySelector('img')?.setAttribute('aria-hidden', 'true');

  let visible = true, t = 0;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(cont);
  new ResizeObserver(() => { renderer.setSize(ancho(), alto()); camara.aspect = ancho() / alto(); camara.updateProjectionMatrix(); }).observe(cont);
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    t += 0.004;
    if (!arrastrando) anguloObj = lim(anguloObj + Math.sin(t) * 0.0012);
    angulo += (anguloObj - angulo) * 0.08;
    posicionar();
    renderer.render(escena, camara);
  });
}
