// Validación compartida de contratos (Catherin). Se usa en el servidor y en pruebas.
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import lead from './lead.schema.json' with { type: 'json' };
import proyecto from './proyecto.schema.json' with { type: 'json' };
import servicio from './servicio.schema.json' with { type: 'json' };
import mueble from './mueble.schema.json' with { type: 'json' };

const ajv = new Ajv2020({ allErrors: true, strict: true });
ajv.addKeyword('version');
addFormats(ajv);

const crear = (schema) => {
  const v = ajv.compile(schema);
  return (dato) => (v(dato) ? { ok: true } : { ok: false, errores: v.errors.map((e) => ({ campo: e.instancePath || e.params?.missingProperty || '/', mensaje: e.message })) });
};

export const validarLead = crear(lead);
export const validarProyecto = crear(proyecto);
export const validarServicio = crear(servicio);
export const validarMueble = crear(mueble);
