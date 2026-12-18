// Sirve /api/leads durante `astro dev` y `astro preview` usando la misma función de Vercel.
export function apiLocal() {
  const montar = (server) => { server.middlewares.use('/api/leads', async (req, res) => {
    let cuerpo = '';
    for await (const c of req) { cuerpo += c; if (cuerpo.length > 4_500_000) { res.statusCode = 413; return res.end(); } }
    req.body = cuerpo;
    // En local cada petición cuenta como un visitante distinto para no bloquear las pruebas con el límite de envíos.
    req.headers['x-forwarded-for'] = 'local-' + Math.random();
    const { default: handler } = await import('../api/leads.js');
    const r = {
      status(c) { res.statusCode = c; return r; },
      setHeader: (k, v) => res.setHeader(k, v),
      json(o) { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); return r; },
    };
    await handler(req, r);
  }); };
  return { name: 'avora-api-local', configureServer: montar, configurePreviewServer: montar };
}
