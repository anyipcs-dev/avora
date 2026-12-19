// Aviso por correo de cada solicitud nueva (Ana). Usa SMTP (por ejemplo Google Workspace de hola@somosavora.com).
// Variables en Vercel (las pone el dueño, nunca en git):
//   SMTP_USER   cuenta que envía (ej. hola@somosavora.com)
//   SMTP_PASS   contraseña de aplicación de esa cuenta
//   SMTP_HOST   opcional, por defecto smtp.gmail.com · SMTP_PORT opcional, por defecto 465
//   LEADS_CORREO_DESTINO  opcional, a quién llega el aviso (por defecto SMTP_USER)
// Si faltan, el lead igual se guarda en Firestore; solo se omite el correo.

const TIPOS = { cocina: 'Cocina integral', closet: 'Clóset o vestidor', entretenimiento: 'Centro de entretenimiento', escritorio: 'Escritorio o zona de trabajo', personalizado: 'Otro mueble a medida', 'no-se-aun': 'Aún no lo sabe' };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function armarCorreo(lead, id) {
  const lugar = lead.municipio === 'Otro' ? `${lead.municipioOtro} (otro)` : lead.municipio;
  const digitos = lead.whatsapp.replace(/\D/g, '');
  const wa = `https://wa.me/${digitos.length === 10 ? '57' + digitos : digitos}`; // celular colombiano sin indicativo
  const filas = [
    ['Nombre', lead.nombre], ['WhatsApp', lead.whatsapp], ['Correo', lead.correo], ['Municipio', lugar],
    ['Proyecto', TIPOS[lead.tipoProyecto] ?? lead.tipoProyecto], ['Descripción', lead.descripcion || '—'], ['Fecha', lead.creado], ['ID en Firestore', id],
  ];
  const texto = `Nueva solicitud de asesoría en somosavora.com\n\n${filas.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nResponder por WhatsApp: ${wa}`;
  const html = `<div style="font-family:Arial,sans-serif;color:#26201C;max-width:560px">
<h2 style="font-weight:400">Nueva solicitud de asesoría</h2>
<table style="border-collapse:collapse;width:100%">${filas.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;color:#8B8075;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px 0">${esc(v)}</td></tr>`).join('')}</table>
<p style="margin-top:20px"><a href="${esc(wa)}" style="background:#26201C;color:#F6F1EA;padding:12px 20px;text-decoration:none;display:inline-block">Escribirle por WhatsApp</a></p>
<p style="color:#8B8075;font-size:12px">Puedes responder este correo para escribirle directamente a ${esc(lead.correo)}.</p></div>`;
  return { asunto: `Nueva solicitud: ${lead.nombre} · ${TIPOS[lead.tipoProyecto] ?? ''} · ${lugar}`, texto, html };
}

export function correoConfigurado(env = process.env) { return Boolean(env.SMTP_USER && env.SMTP_PASS); }

export async function avisarLead(lead, id, env = process.env) {
  if (!correoConfigurado(env)) { console.warn('Aviso por correo omitido: faltan SMTP_USER/SMTP_PASS'); return false; }
  const { default: nodemailer } = await import('nodemailer');
  const transporte = nodemailer.createTransport({
    host: env.SMTP_HOST || 'smtp.gmail.com', port: Number(env.SMTP_PORT || 465), secure: Number(env.SMTP_PORT || 465) === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  const { asunto, texto, html } = armarCorreo(lead, id);
  await transporte.sendMail({
    from: `"Web AVORA" <${env.SMTP_USER}>`, to: env.LEADS_CORREO_DESTINO || env.SMTP_USER,
    replyTo: `"${lead.nombre.replace(/"/g, '')}" <${lead.correo}>`, subject: asunto, text: texto, html,
  });
  return true;
}
