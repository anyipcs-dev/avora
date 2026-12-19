// npm run test:api — pruebas del endpoint de leads (Ana).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { procesarLead, reiniciarLimite } from '../api/_lib/procesar.js';
import { armarCorreo, avisarLead } from '../api/_lib/correo.js';

const valido = { nombre: 'Persona de prueba', whatsapp: '3000000000', correo: 'persona@ejemplo.com', municipio: 'Envigado', tipoProyecto: 'cocina', descripcion: 'Cocina pequeña, quiero más almacenamiento.', aceptaDatos: true };
const guardados = [];
const guardar = async (lead, fotos) => { guardados.push({ lead, fotos }); return 'id-' + guardados.length; };
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]).toString('base64');

beforeEach(() => { reiniciarLimite(); guardados.length = 0; });

test('lead válido → 201 y se guarda', async () => {
  const r = await procesarLead(valido, { ip: '1', guardar });
  assert.equal(r.status, 201); assert.equal(guardados.length, 1);
  assert.equal(guardados[0].lead.whatsapp, '3000000000');
});
test('lead inválido → 400 con errores', async () => {
  const r = await procesarLead({ ...valido, whatsapp: 'abc', tipoProyecto: 'piscina' }, { ip: '1', guardar });
  assert.equal(r.status, 400); assert.ok(r.json.errores.length >= 2); assert.equal(guardados.length, 0);
});
test('sin autorización de datos → 400', async () => {
  assert.equal((await procesarLead({ ...valido, aceptaDatos: false }, { ip: '1', guardar })).status, 400);
});
test('campos extra → 400', async () => {
  assert.equal((await procesarLead({ ...valido, admin: true }, { ip: '1', guardar })).status, 400);
});
test('honeypot lleno → 201 falso, no se guarda', async () => {
  const r = await procesarLead({ ...valido, empresa: 'bot' }, { ip: '1', guardar });
  assert.equal(r.status, 201); assert.equal(guardados.length, 0);
});
test('más de 5 envíos en 10 min → 429', async () => {
  for (let i = 0; i < 5; i++) assert.equal((await procesarLead(valido, { ip: '9', guardar })).status, 201);
  assert.equal((await procesarLead(valido, { ip: '9', guardar })).status, 429);
});
test('foto PNG válida se acepta; foto falsa se rechaza', async () => {
  assert.equal((await procesarLead({ ...valido, fotos: [{ nombre: 'a.png', tipo: 'image/png', datos: png }] }, { ip: '2', guardar })).status, 201);
  const falsa = Buffer.from('<script>alert(1)</script>').toString('base64');
  assert.equal((await procesarLead({ ...valido, fotos: [{ nombre: 'x.png', tipo: 'image/png', datos: falsa }] }, { ip: '3', guardar })).status, 400);
});
test('texto se limpia de < >', async () => {
  await procesarLead({ ...valido, descripcion: 'Hola <b>cocina</b> pequeña ok' }, { ip: '4', guardar });
  assert.ok(!guardados[0].lead.descripcion.includes('<'));
});

test('se guarda el correo y el municipio "Otro" con su nombre', async () => {
  const r = await procesarLead({ ...valido, correo: 'Ana@Ejemplo.com', municipio: 'Otro', municipioOtro: 'Santa Fe de Antioquia' }, { ip: 'o', guardar });
  assert.equal(r.status, 201);
  assert.equal(guardados[0].lead.correo, 'ana@ejemplo.com');
  assert.equal(guardados[0].lead.municipioOtro, 'Santa Fe de Antioquia');
});

test('municipio fuera de la lista o sin correo → 400', async () => {
  assert.equal((await procesarLead({ ...valido, municipio: 'Cualquier cosa' }, { ip: 'm', guardar })).status, 400);
  const { correo, ...sinCorreo } = valido;
  assert.equal((await procesarLead(sinCorreo, { ip: 'c', guardar })).status, 400);
});

test('después de guardar se envía el aviso; si el correo falla, igual responde 201', async () => {
  const avisos = [];
  const r = await procesarLead(valido, { ip: 'n', guardar, notificar: async (lead, id) => avisos.push({ lead, id }) });
  assert.equal(r.status, 201); assert.equal(avisos.length, 1); assert.equal(avisos[0].id, r.json.id);
  const r2 = await procesarLead(valido, { ip: 'n2', guardar, notificar: async () => { throw new Error('smtp caído'); } });
  assert.equal(r2.status, 201);
});

test('el correo de aviso trae los datos de la persona y escapa HTML', () => {
  const c = armarCorreo({ ...valido, nombre: 'Ana <b>', whatsapp: '3001112233', creado: '2026-12-18T00:00:00Z' }, 'abc');
  assert.match(c.asunto, /Ana <b>/);
  assert.match(c.texto, /persona@ejemplo\.com/);
  assert.match(c.texto, /wa\.me\/573001112233/);
  assert.ok(!c.html.includes('<b>')); assert.ok(c.html.includes('&lt;b&gt;'));
});

test('sin SMTP configurado el aviso se omite sin error', async () => {
  assert.equal(await avisarLead({ ...valido, creado: 'x' }, 'id', {}), false);
});

test('WhatsApp: exactamente 10 números sin indicativo', async () => {
  for (const w of ['+57 300 000 0000', '300000000', '30000000001', '300 000 0000', '573000000000']) assert.equal((await procesarLead({ ...valido, whatsapp: w }, { ip: 'w' + w, guardar })).status, 400, w);
  assert.equal((await procesarLead({ ...valido, whatsapp: '3104567890' }, { ip: 'w-ok', guardar })).status, 201);
});

test('la descripción es opcional', async () => {
  const { descripcion, ...sin } = valido;
  assert.equal((await procesarLead(sin, { ip: 'd1', guardar })).status, 201);
  assert.equal(guardados.at(-1).lead.descripcion, '');
  assert.equal((await procesarLead({ ...valido, descripcion: '' }, { ip: 'd2', guardar })).status, 201);
});

test('el enlace de WhatsApp del aviso agrega el 57', () => {
  const c = armarCorreo({ ...valido, whatsapp: '3001112233', creado: 'x' }, 'id');
  assert.match(c.texto, /wa\.me\/573001112233/);
});
