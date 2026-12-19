// Lógica del endpoint de leads (Ana). Independiente de Vercel para poder probarla.
import { validarLead } from '../../src/contracts/validar.mjs';

const VENTANA_MS = 10 * 60_000;
const MAX_POR_VENTANA = 5;
const intentos = new Map(); // límite por instancia (best-effort); para algo más fuerte usar Firestore/Upstash

export function limitar(ip, ahora = Date.now()) {
  const lista = (intentos.get(ip) || []).filter((t) => ahora - t < VENTANA_MS);
  lista.push(ahora);
  intentos.set(ip, lista);
  if (intentos.size > 5000) intentos.clear();
  return lista.length <= MAX_POR_VENTANA;
}
export const reiniciarLimite = () => intentos.clear();

const MAGIC = { 'image/jpeg': [0xff, 0xd8, 0xff], 'image/png': [0x89, 0x50, 0x4e, 0x47], 'image/webp': [0x52, 0x49, 0x46, 0x46] };
function fotoValida(f) {
  const buf = Buffer.from(f.datos, 'base64');
  const m = MAGIC[f.tipo];
  return buf.length > 0 && buf.length <= 1_000_000 && m.every((b, i) => buf[i] === b) ? buf : null;
}

const limpiar = (s) => String(s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim();

/**
 * @param {unknown} cuerpo  JSON recibido
 * @param {{ip:string, guardar:(lead:object, fotos:{nombre:string,tipo:string,buffer:Buffer}[])=>Promise<string>, notificar?:(lead:object, id:string)=>Promise<unknown>}} ctx
 * @returns {Promise<{status:number, json:object}>}
 */
export async function procesarLead(cuerpo, { ip = 'desconocida', guardar, notificar }) {
  if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) return { status: 400, json: { ok: false, errores: [{ campo: '/', mensaje: 'cuerpo inválido' }] } };
  const { empresa, ...lead } = cuerpo;
  // Honeypot: los bots llenan el campo oculto "empresa". Respondemos éxito sin guardar.
  if (empresa) return { status: 201, json: { ok: true, id: 'ok' } };
  if (!limitar(ip)) return { status: 429, json: { ok: false, error: 'demasiadas-solicitudes' } };
  const v = validarLead(lead);
  if (!v.ok) return { status: 400, json: { ok: false, errores: v.errores } };
  const fotos = [];
  for (const f of lead.fotos ?? []) {
    const buffer = fotoValida(f);
    if (!buffer) return { status: 400, json: { ok: false, errores: [{ campo: '/fotos', mensaje: 'imagen inválida o mayor a 1 MB' }] } };
    fotos.push({ nombre: limpiar(f.nombre), tipo: f.tipo, buffer });
  }
  const registro = {
    nombre: limpiar(lead.nombre), whatsapp: lead.whatsapp.replace(/\s/g, ''), correo: limpiar(lead.correo).toLowerCase(), municipio: lead.municipio,
    ...(lead.municipio === 'Otro' ? { municipioOtro: limpiar(lead.municipioOtro) } : {}),
    tipoProyecto: lead.tipoProyecto, descripcion: limpiar(lead.descripcion ?? ''), aceptaDatos: true,
    origen: limpiar(lead.origen ?? ''), estado: 'nuevo', creado: new Date().toISOString(), version: '1.2.0',
  };
  try {
    const id = await guardar(registro, fotos);
    // El aviso por correo nunca hace fallar la solicitud: el lead ya quedó guardado.
    if (notificar) { try { await notificar(registro, id); } catch (e) { console.error('No se pudo enviar el aviso por correo', e?.message); } }
    return { status: 201, json: { ok: true, id } };
  } catch (e) {
    console.error('Error guardando lead', e);
    return { status: 500, json: { ok: false, error: 'no-se-pudo-guardar' } };
  }
}
