// POST /api/leads — función serverless de Vercel (Ana · Agente 1).
import { procesarLead } from './_lib/procesar.js';
import { guardarLead } from './_lib/almacen.js';
import { avisarLead } from './_lib/correo.js';

export const config = { maxDuration: 15 };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'metodo-no-permitido' }); }
  if (!String(req.headers['content-type'] || '').includes('application/json')) return res.status(415).json({ ok: false, error: 'tipo-no-soportado' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  let cuerpo = req.body;
  if (typeof cuerpo === 'string') { try { cuerpo = JSON.parse(cuerpo); } catch { cuerpo = null; } }
  const r = await procesarLead(cuerpo, { ip, guardar: guardarLead, notificar: avisarLead });
  return res.status(r.status).json(r.json);
}
