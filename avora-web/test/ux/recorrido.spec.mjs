// Recorrido de usuario de la página única: menú por secciones, carrusel, ventanas flotantes y formulario.
import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const CAPTURAS = '../05-Elizabeth-UXUI/reportes/capturas';
const SECCIONES = ['nosotros', 'servicios', 'ambientes', 'proceso', 'contacto'];

test('la página carga, tiene SEO básico, no desborda y no muestra la etiqueta "render conceptual"', async ({ page }, info) => {
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  expect((await page.title()).length).toBeGreaterThan(10);
  expect(await page.locator('meta[name=description]').getAttribute('content')).toBeTruthy();
  await expect(page.locator('.wa-flotante')).toBeVisible();
  const desborde = await page.evaluate(() => Math.max(document.documentElement.scrollWidth - window.innerWidth, 0));
  expect(desborde, 'sin scroll horizontal').toBe(0);
  expect(errores).toEqual([]);
  for (const img of await page.locator('img').all()) expect(await img.getAttribute('alt')).not.toBeNull();
  expect((await page.locator('body').innerText()).toLowerCase()).not.toContain('render conceptual');
  fs.mkdirSync(CAPTURAS, { recursive: true });
  await page.evaluate(() => document.querySelectorAll('.revelar').forEach((e) => e.classList.add('visible')));
  await page.screenshot({ path: `${CAPTURAS}/${info.project.name}_inicio.png`, fullPage: true });
});

test('el hero comunica y el CTA principal lleva a WhatsApp o al formulario', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Cocinas integrales y muebles a medida en Medellín');
  await expect(page.locator('.titular')).toContainText('Tu espacio tiene más posibilidades');
  const cta = page.getByRole('link', { name: 'Diseña tu espacio' }).first();
  await expect(cta).toBeInViewport();
  const href = await cta.getAttribute('href');
  expect(href.startsWith('https://wa.me/') || href === '/#contacto').toBeTruthy();
});

test('el menú lleva a cada parte de la misma página y marca la parte visible', async ({ page, isMobile }) => {
  await page.goto('/');
  for (const id of SECCIONES) {
    if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click();
    const nav = page.getByRole('navigation', { name: 'Principal' });
    const enlace = nav.locator(`a[data-seccion="${id}"]`);
    await enlace.click();
    await expect(page).toHaveURL(new RegExp(`/#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport({ ratio: 0.5 });
    await expect(enlace).toHaveAttribute('aria-current', 'true');
    await expect(nav.locator('a[aria-current]')).toHaveCount(1);
  }
});

test('cada parte ocupa la pantalla completa', async ({ page }) => {
  await page.goto('/');
  const alto = page.viewportSize().height;
  for (const id of ['inicio', ...SECCIONES]) {
    const caja = await page.locator(`#${id}`).boundingBox();
    expect(caja.height, id).toBeGreaterThanOrEqual(alto - 2);
  }
});

test('carrusel: el nombre del ambiente cambia con la imagen', async ({ page }) => {
  await page.goto('/');
  const carrusel = page.locator('[data-carrusel]');
  await expect(carrusel.locator('[data-diapo] img')).toHaveCount(6);
  const lugar = carrusel.locator('[data-lugar-texto]');
  await expect(lugar).toHaveText('Cocina integral');
  await carrusel.getByRole('tab', { name: 'Ver centro de entretenimiento para sala' }).click();
  await expect(lugar).toHaveText('Centro de entretenimiento');
  await expect(carrusel.locator('[data-lugar-donde]')).toHaveText('para sala');
  await expect(carrusel.locator('[data-num]')).toHaveText('02');
  await expect(carrusel.locator('.diapo.activa')).toHaveAttribute('data-lugar', 'Sala');
  await carrusel.getByRole('tab', { name: 'Ver vestier abierto para habitación' }).click();
  await expect(lugar).toHaveText('Vestier');
});

for (const [grupo, primero, segundo] of [['servicios', 'Cocinas integrales a medida', 'Clósets y vestidores'], ['ambientes', 'Cocina integral en L para apartamento', 'Cocina integral lineal en nogal']]) {
  test(`${grupo}: la tarjeta se abre en ventana flotante, pasa a la siguiente y se cierra`, async ({ page }) => {
    await page.goto(`/#${grupo}`);
    await page.locator(`[data-abrir="${grupo}"][data-i="0"]`).click();
    const ventana = page.locator('[data-ventana]');
    await expect(ventana).toBeVisible();
    await expect(page).toHaveURL(/\/#/);
    const vista = page.viewportSize();
    await expect.poll(async () => (await ventana.boundingBox()).width / vista.width).toBeGreaterThan(0.88);
    await expect.poll(async () => (await ventana.boundingBox()).height / vista.height).toBeGreaterThan(0.88);
    await expect(ventana.getByRole('heading', { level: 2 })).toHaveText(primero);
    await expect(ventana.locator('[data-vf-img]')).toHaveAttribute('src', /\.webp$/);
    await ventana.getByRole('button', { name: 'Siguiente' }).click();
    await expect(ventana.getByRole('heading', { level: 2 })).toHaveText(segundo);
    await ventana.getByRole('button', { name: 'Anterior' }).click();
    await expect(ventana.getByRole('heading', { level: 2 })).toHaveText(primero);
    await ventana.getByRole('button', { name: 'Cerrar' }).click();
    await expect(ventana).toBeHidden();
    await page.locator(`[data-abrir="${grupo}"][data-i="1"]`).click();
    await expect(ventana).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(ventana).toBeHidden();
  });
}

test('la política de datos se abre en ventana flotante desde el formulario', async ({ page }) => {
  await page.goto('/#contacto');
  await page.locator('[data-form]').getByRole('link', { name: 'política de tratamiento de datos' }).click();
  const priv = page.locator('[data-privacidad]');
  await expect(priv).toBeVisible();
  await expect(priv).toContainText('Tratamiento de datos personales');
  await priv.getByRole('button', { name: 'Cerrar' }).click();
  await expect(priv).toBeHidden();
});

test('formulario: valida, se llena con teclado y se envía', async ({ page }) => {
  await page.goto('/#contacto');
  const form = page.locator('[data-form]');
  await form.getByRole('button', { name: 'Solicitar asesoría' }).click();
  await expect(form.locator('[data-estado]')).toContainText('Revisa los campos');
  await form.getByLabel('Nombre').fill('Prueba UX Elizabeth');
  await page.keyboard.press('Tab');
  await page.keyboard.type('+57 300 000 00001');
  await expect(form.getByLabel('WhatsApp')).toHaveValue('5730000000'); // solo números, máximo 10
  await form.getByLabel('WhatsApp').fill('');
  await page.keyboard.type('3001234567');
  await form.getByLabel('Correo electrónico').fill('prueba.ux@ejemplo.com');
  const buscar = form.getByRole('combobox', { name: 'Municipio o ciudad' });
  await buscar.click();
  await page.keyboard.type('sabane');
  await page.keyboard.press('Enter');
  await expect(buscar).toHaveValue('Sabaneta');
  await form.getByLabel('Tipo de proyecto').selectOption('cocina');
  // la descripción es opcional: se envía sin llenarla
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

test('formulario: no pide fotos (se envían por WhatsApp)', async ({ page }) => {
  await page.goto('/#contacto');
  await expect(page.locator('[data-form] input[type=file]')).toHaveCount(0);
  await expect(page.locator('[data-form]')).toContainText('compártelas por WhatsApp');
});

test('las páginas viejas ya no existen (todo está en una sola página)', async ({ page }) => {
  for (const ruta of ['/servicios/', '/ambientes/', '/proyectos/', '/nosotros/', '/contacto/', '/proceso/', '/privacidad/']) {
    const r = await page.goto(ruta);
    expect(r.status() === 404 || new URL(page.url()).pathname === '/', ruta).toBeTruthy();
  }
});

test('formulario: municipios en orden alfabético, con buscador y "Otro" al final', async ({ page }) => {
  await page.goto('/#contacto');
  const form = page.locator('[data-form]');
  const buscar = form.getByRole('combobox', { name: 'Municipio o ciudad' });
  const lista = form.getByRole('listbox', { name: 'Municipios' });
  await buscar.click();
  await expect(lista).toBeVisible();
  const nombres = (await lista.getByRole('option').allTextContents()).map((t) => t.trim());
  expect(nombres.at(-1)).toContain('Otro');
  const sinOtro = nombres.slice(0, -1);
  expect(sinOtro).toEqual([...sinOtro].sort((a, b) => a.localeCompare(b, 'es')));
  for (const m of ['Medellín', 'Bello', 'Envigado', 'Itagüí', 'Sabaneta', 'Rionegro', 'La Ceja', 'Guatapé', 'El Retiro']) expect(sinOtro).toContain(m);
  // buscar sin tildes
  await page.keyboard.type('itagui');
  await expect(lista.getByRole('option', { name: 'Itagüí' })).toBeVisible();
  await expect(lista.getByRole('option', { name: 'Medellín' })).toBeHidden();
  await expect(lista.getByRole('option', { name: /Otro/ })).toBeVisible();
  // sin resultados → sugiere "Otro"
  await buscar.fill('Cali');
  await expect(lista).toContainText('Elige «Otro»');
  const otro = form.getByLabel('¿Cuál municipio o ciudad?');
  await expect(otro).toBeHidden();
  await lista.getByRole('option', { name: /Otro/ }).click();
  await expect(otro).toBeVisible();
  await expect(otro).toHaveAttribute('required', '');
  await buscar.fill('');
  await buscar.click();
  await lista.getByRole('option', { name: 'Medellín' }).click();
  await expect(buscar).toHaveValue('Medellín');
  await expect(otro).toBeHidden();
  await expect(form.getByLabel('Correo electrónico')).toHaveAttribute('type', 'email');
});

test('ambientes: primero el mueble y después el lugar', async ({ page }) => {
  await page.goto('/#ambientes');
  const nombres = await page.locator('.tarjeta .nombre').allTextContents();
  for (const n of ['Centro de entretenimiento para sala', 'Clóset para habitación', 'Escritorio flotante para estudio']) expect(nombres).toContain(n);
  for (const n of nombres) expect(n).not.toMatch(/^(Sala|Habitación|Estudio|Comedor) con/);
});

test('SEO: canónica con www, h1 con la búsqueda principal y datos estructurados válidos', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe('https://www.somosavora.com/');
  await expect(page.locator('h1')).toHaveText(/cocinas integrales y muebles a medida en medellín/i);
  expect(await page.locator('meta[name=robots]').getAttribute('content')).toContain('index');
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
  const tipos = JSON.stringify(ld);
  for (const t of ['HomeAndConstructionBusiness', 'FAQPage', 'OfferCatalog', 'WebSite', 'Envigado', 'Rionegro']) expect(tipos).toContain(t);
  expect(tipos).not.toMatch(/aggregateRating|review|streetAddress/i); // sin datos inventados
});

test('preguntas frecuentes: visibles en la página y se abren', async ({ page }) => {
  await page.goto('/#preguntas');
  const faq = page.locator('#preguntas');
  await expect(faq.locator('details')).toHaveCount(6);
  const q = faq.locator('summary', { hasText: '¿En qué municipios' });
  await q.click();
  await expect(faq).toContainText('Sabaneta');
  await expect(faq).toContainText('El Carmen de Viboral');
});
