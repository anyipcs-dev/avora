// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { apiLocal } from './scripts/api-local.mjs';

// EXPORTAR=1 genera una copia estática legible (sin minificar, nombres fijos: css/ y js/)
// en ../sitio-avora para abrirla y editarla en Visual Studio Code (scripts/exportar.mjs ordena css/ y js/).
const exportar = process.env.EXPORTAR === '1';

export default defineConfig({
  site: 'https://www.somosavora.com',
  trailingSlash: 'ignore', // Vercel (vercel.json) fuerza la barra final en producción
  integrations: [sitemap({ filter: (p) => !p.includes('/404'), serialize: (item) => ({ ...item, lastmod: new Date().toISOString(), changefreq: 'monthly', priority: 1 }) })],
  build: { inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  ...(exportar ? { outDir: '../sitio-avora', compressHTML: false } : {}),
  vite: {
    plugins: [apiLocal()],
    build: {
      assetsInlineLimit: 0,
      ...(exportar ? {
        minify: false,
        cssMinify: false
      } : {}),
    },
  },
});
