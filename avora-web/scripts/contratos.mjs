// npm run contratos — verifica sincronía con 03-Catherin-APIs y que los ejemplos se comporten como se espera.
import fs from 'node:fs';
import path from 'node:path';
import { validarLead, validarServicio, validarMueble } from '../src/contracts/validar.mjs';
import { MUEBLES } from '../src/data/muebles.js';
import { SERVICIOS } from '../src/data/servicios.js';

const fuente = path.resolve('..', '03-Catherin-APIs', 'contratos');
let fallos = 0;
const ok = (cond, msg) => { console.log(`${cond ? '✅' : '❌'} ${msg}`); if (!cond) fallos++; };

for (const f of fs.readdirSync(fuente).filter((f) => f.endsWith('.schema.json'))) {
  ok(fs.readFileSync(path.join(fuente, f), 'utf8') === fs.readFileSync(path.join('src/contracts', f), 'utf8'), `${f} sincronizado`);
}
const ej = (n) => JSON.parse(fs.readFileSync(path.join(fuente, 'ejemplos', n), 'utf8'));
ok(validarLead(ej('lead.valido.json')).ok, 'lead.valido.json pasa');
ok(!validarLead(ej('lead.invalido.json')).ok, 'lead.invalido.json falla');
for (const s of SERVICIOS) ok(validarServicio(s).ok, `servicio ${s.slug} cumple contrato` + (validarServicio(s).ok ? '' : ' ' + JSON.stringify(validarServicio(s).errores)));
for (const m of MUEBLES) { const r = validarMueble(m); ok(r.ok, `mueble ${m.id} cumple contrato` + (r.ok ? "" : " " + JSON.stringify(r.errores))); }
ok(new Set(MUEBLES.map((m) => m.id)).size === MUEBLES.length, "ids de muebles únicos");
process.exit(fallos ? 1 : 0);
