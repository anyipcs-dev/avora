// Recorrido de usuario: navega todas las pestañas con mouse y teclado y envía el formulario de prueba.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const PAGINAS = ['/', '/ambientes/', '/servicios/', '/servicios/cocinas-integrales-medellin/', '/servicios/closets-a-medida-medellin/', '/servicios/centros-de-entretenimiento/', '/servicios/escritorios-y-zonas-de-trabajo/', '/servicios/mobiliario-personalizado/', '/proyectos/', '/proceso/', '/nosotros/', '/contacto/', '/privacidad/'];
const CAPTURAS = '../05-Elizabeth-UXUI/reportes/capturas';

for (const ruta of PAGINAS) {
  test(`${ruta} carga, tiene SEO básico y no desborda`, async ({ page }, info) => {
    const errores = [];
    page.on('pageerror', (e) => errores.push(e.message));
    await page.goto(ruta);
    await expect(page.locator('h1')).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(10);
    expect(await page.locator('meta[name=description]').getAttribute('content')).toBeTruthy();
    await expect(page.locator('.wa-flotante')).toBeVisible();
    const desborde = await page.evaluate(() => { window.scrollTo(-5000, 0); const izq = window.scrollX; window.scrollTo(5000, 0); const der = window.scrollX; window.scrollTo(0, 0); return Math.max(document.documentElement.scrollWidth - window.innerWidth, der, -izq); });
    expect(desborde, 'sin scroll horizontal').toBeLessThanOrEqual(0);
    expect(errores).toEqual([]);
    for (const img of await page.locator('img').all()) expect(await img.getAttribute('alt')).toBeTruthy();
    fs.mkdirSync(CAPTURAS, { recursive: true });
    await page.evaluate(() => document.querySelectorAll('.revelar').forEach((e) => e.classList.add('visible')));
    await page.screenshot({ path: `${CAPTURAS}/${info.project.name}${ruta.replaceAll('/', '_') || '_'}.png`, fullPage: true });
  });
}

test('el hero comunica y el CTA principal lleva a WhatsApp o al formulario', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Tu espacio tiene más posibilidades');
  const cta = page.getByRole('link', { name: 'Diseña tu espacio' }).first();
  await expect(cta).toBeInViewport();
  const href = await cta.getAttribute('href');
  expect(href.startsWith('https://wa.me/') || href === '/contacto/').toBeTruthy();
  if (href.startsWith('https://wa.me/')) expect(decodeURIComponent(href)).toContain('Hola AVORA, quiero diseñar mi espacio');
});

test('navegación entre pestañas con el menú', async ({ page, isMobile }) => {
  await page.goto('/');
  for (const nombre of ['Servicios', 'Ambientes', 'Proyectos', 'Proceso', 'Nosotros', 'Contacto']) {
    if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click();
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: nombre, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${nombre.toLowerCase()}/$`));
  }
});

test('proyectos muestran su tipo (render vs instalado)', async ({ page }) => {
  await page.goto('/proyectos/');
  const tarjetas = page.locator('article.proyecto');
  expect(await tarjetas.count()).toBeGreaterThan(0);
  for (const t of await tarjetas.all()) await expect(t.locator('.etiqueta')).toHaveText(/Proyecto instalado|Render conceptual|Propuesta de diseño/);
});

test('formulario: valida, se llena con teclado y se envía', async ({ page }) => {
  await page.goto('/contacto/');
  const form = page.locator('[data-form]');
  await form.getByRole('button', { name: 'Solicitar asesoría' }).click();
  await expect(form.locator('[data-estado]')).toContainText('Revisa los campos');
  await form.getByLabel('Nombre').fill('Prueba UX Elizabeth');
  await page.keyboard.press('Tab');
  await page.keyboard.type('+57 300 000 0000');
  await form.getByLabel('Municipio o ciudad').fill('Sabaneta');
  await form.getByLabel('Tipo de proyecto').selectOption('cocina');
  await form.getByLabel('Cuéntanos brevemente tu proyecto').fill('Cocina de 2,5 m en apartamento VIS, quiero más almacenamiento.');
  await form.getByRole('checkbox').check();
  await form.getByRole('button', { name: 'Solicitar asesoría' }).click();
  const gracias = form.locator('[data-gracias]');
  await expect(gracias).toBeVisible({ timeout: 15_000 });
  await expect(gracias).toContainText('¡Gracias, Prueba! Recibimos tu solicitud.');
  await expect(gracias).toContainText('Nos pondremos en contacto contigo');
  await expect(form.getByRole('button', { name: 'Solicitar asesoría' })).toBeHidden();
  await gracias.getByRole('button', { name: 'Enviar otra solicitud' }).click();
  await expect(form.getByLabel('Nombre')).toBeVisible();
});

test('ambientes: cada render tiene etiqueta, servicio y botón a WhatsApp', async ({ page }) => {
  await page.goto('/ambientes/');
  const items = page.locator('.galeria > li');
  expect(await items.count()).toBeGreaterThanOrEqual(6);
  for (const it of await items.all()) {
    await expect(it.locator('.etiqueta')).toHaveText('Render conceptual');
    expect(await it.locator('img').getAttribute('src')).toMatch(/^\/img\/ambientes\/.+\.webp$/);
    await expect(it.getByRole('link', { name: 'Quiero algo así' })).toBeVisible();
    expect(await it.locator('a.suave').getAttribute('href')).toMatch(/^\/servicios\/.+\/$/);
  }
  await expect(page.locator('body')).not.toContainText('$');
});

test('el catálogo viejo de muebles ya no existe', async ({ page }) => {
  const r = await page.goto('/muebles/');
  expect(r.status() === 404 || page.url().endsWith('/ambientes/')).toBeTruthy();
});

test('formulario: no pide fotos (se envían por WhatsApp)', async ({ page }) => {
  await page.goto('/contacto/');
  await expect(page.locator('[data-form] input[type=file]')).toHaveCount(0);
  await expect(page.locator('[data-form]')).toContainText('compártelas por WhatsApp');
});

test('inicio: carrusel de renders recorre la casa y cada imagen dice que es render', async ({ page }) => {
  await page.goto('/');
  const carrusel = page.locator('[data-carrusel]');
  await expect(carrusel.locator('canvas')).toHaveCount(0);
  await expect(carrusel.locator('[data-diapo]')).toHaveCount(6);
  await expect(carrusel.locator('.lugar .etiqueta')).toHaveText('Render conceptual');
  await carrusel.getByRole('tab', { name: 'Ver Habitación' }).click();
  await expect(carrusel.locator('[data-lugar]').first()).toHaveText('Habitación');
  await expect(carrusel.locator('[data-num]')).toHaveText('03');
  for (const img of await page.locator('main img').all()) expect(await img.getAttribute('src')).not.toMatch(/\.svg$/);
});

test('inicio: se recorre por pantallas completas', async ({ page }) => {
  await page.goto('/');
  const alto = page.viewportSize().height;
  for (const id of ['nosotros', 'servicios', 'ambientes', 'proceso', 'contacto']) {
    const caja = await page.locator(`#${id}`).boundingBox();
    expect(caja.height, id).toBeGreaterThanOrEqual(alto - 2);
  }
});
