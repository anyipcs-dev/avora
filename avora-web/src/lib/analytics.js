// Medición de conversiones. Se activa solo si hay GA4/Meta configurados (window.gtag / window.fbq).
export function track(evento, datos = {}) {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: evento, ...datos });
    if (typeof window.gtag === 'function') window.gtag('event', evento, datos);
    if (typeof window.fbq === 'function' && evento === 'lead_enviado') window.fbq('track', 'Lead');
  } catch {}
}
export function escucharWhatsapp() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-wa]');
    if (a) track('click_whatsapp', { ubicacion: a.dataset.wa });
  });
}
