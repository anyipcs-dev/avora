// Recorrido de usuario: navega todas las pestañas con mouse y teclado y envía el formulario de prueba.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const PAGINAS = ['/', '/muebles/', '/servicios/', '/servicios/cocinas-integrales-medellin/', '/servicios/closets-a-medida-medellin/', '/servicios/centros-de-entretenimiento/', '/servicios/escritorios-y-zonas-de-trabajo/', '/servicios/mobiliario-personalizado/', '/proyectos/', '/proceso/', '/nosotros/', '/contacto/', '/privacidad/'];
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
  for (const nombre of ['Servicios', 'Muebles', 'Proyectos', 'Proceso', 'Nosotros', 'Contacto']) {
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

test('muebles: cada tarjeta muestra medidas, material y precio', async ({ page }) => {
  await page.goto('/muebles/');
  const tarjetas = page.locator('[data-item]');
  expect(await tarjetas.count()).toBeGreaterThanOrEqual(10);
  for (const t of await tarjetas.all()) {
    await expect(t).toContainText(/\d+ × \d+ × \d+ cm/);
    await expect(t).toContainText('Melamina RH');
    await expect(t.locator('.precio strong')).toHaveText(/\$\s?[\d.]+/);
  }
});

test('muebles: el buscador filtra, combina con categoría y ordena', async ({ page }) => {
  await page.goto('/muebles/');
  const visibles = page.locator('[data-item]:not([hidden])');
  const total = await visibles.count();
  await page.getByRole('searchbox', { name: 'Buscar muebles' }).fill('closet');
  await expect(page.locator('[data-conteo]')).toHaveText('2 muebles');
  await expect(visibles.first()).toContainText('Clóset');
  await expect(page).toHaveURL(/q=closet/);
  await page.getByRole('searchbox', { name: 'Buscar muebles' }).fill('');
  await page.getByRole('group', { name: 'Categoría' }).getByRole('button', { name: 'Cocina' }).click();
  const cocina = await visibles.count();
  expect(cocina).toBeGreaterThan(0); expect(cocina).toBeLessThan(total);
  for (const t of await visibles.all()) await expect(t.locator('.cat')).toHaveText('Cocina');
  await page.getByLabel('Ordenar').selectOption('asc');
  const precios = await visibles.evaluateAll((els) => els.map((e) => Number(e.dataset.precio)));
  expect(precios).toEqual([...precios].sort((a, b) => a - b));
  await page.getByRole('searchbox', { name: 'Buscar muebles' }).fill('piscina');
  await expect(page.locator('[data-vacio]')).toBeVisible();
  await page.getByRole('button', { name: 'Ver todos los muebles' }).click();
  await expect(visibles).toHaveCount(total);
});

test('muebles: la búsqueda se puede compartir por URL', async ({ page }) => {
  await page.goto('/muebles/?q=mesa%20de%20noche&cat=habitacion');
  await expect(page.locator('[data-conteo]')).toHaveText('2 muebles');
  await expect(page.getByRole('searchbox', { name: 'Buscar muebles' })).toHaveValue('mesa de noche');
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
  await expect(carrusel.locator('[data-num]')).toHaveText('02');
  for (const img of await page.locator('main img').all()) expect(await img.getAttribute('src')).not.toMatch(/\.svg$/);
});

test('inicio: se recorre por pantallas completas', async ({ page }) => {
  await page.goto('/');
  const alto = page.viewportSize().height;
  for (const id of ['nosotros', 'servicios', 'muebles', 'proceso', 'contacto']) {
    const caja = await page.locator(`#${id}`).boundingBox();
    expect(caja.height, id).toBeGreaterThanOrEqual(alto - 2);
  }
});
