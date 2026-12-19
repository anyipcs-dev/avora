import { SITIO } from '../data/sitio.js';
/** Enlace de WhatsApp con mensaje prellenado. Sin número configurado lleva al formulario. */
export function enlaceWhatsapp(extra = '') {
  if (!SITIO.whatsapp) return '/#contacto';
  const texto = extra ? `${SITIO.mensajeWhatsapp} ${extra}` : SITIO.mensajeWhatsapp;
  return `https://wa.me/${SITIO.whatsapp}?text=${encodeURIComponent(texto)}`;
}
