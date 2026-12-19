// npm run contratos — verifica sincronía con 03-Catherin-APIs y que los ejemplos se comporten como se espera.
import fs from 'node:fs';
import path from 'node:path';
import { validarLead, validarServicio } from '../src/contracts/validar.mjs';
import { SERVICIOS } from '../src/data/servicios.js';
import { LISTA_MUNICIPIOS } from '../src/data/municipios.js';
import esquemaLead from '../src/contracts/lead.schema.json' with { type: 'json' };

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
ok(JSON.stringify(esquemaLead.properties.municipio.enum) === JSON.stringify(LISTA_MUNICIPIOS), 'lista de municipios del formulario = enum del contrato');
const base = ej('lead.valido.json');
ok(!validarLead({ ...base, municipio: 'Otro' }).ok, 'municipio "Otro" sin municipioOtro falla');
ok(validarLead({ ...base, municipio: 'Otro', municipioOtro: 'Santa Fe de Antioquia' }).ok, 'municipio "Otro" con municipioOtro pasa');
ok(!validarLead({ ...base, municipio: 'Cualquier cosa' }).ok, 'municipio fuera de la lista falla');
ok(!validarLead({ ...base, correo: 'no-es-correo' }).ok, 'correo inválido falla');
process.exit(fallos ? 1 : 0);
