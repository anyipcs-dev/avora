# SDD 3 · Historias de usuario

| ID | Historia | Criterios de aceptación | Agentes |
|---|---|---|---|
| HU-01 | Como visitante en el celular quiero entender en 5 segundos qué hace AVORA | Hero con título y texto del brief, CTA "Diseña tu espacio" visible sin hacer scroll en 375px | Beatriz, Elizabeth |
| HU-02 | Como visitante quiero escribirle a AVORA por WhatsApp desde cualquier página | Botón flotante en todas las páginas; abre `wa.me/<número>` con el mensaje inicial del brief; evento `click_whatsapp` | Beatriz, Elizabeth |
| HU-03 | Como visitante quiero ver los servicios y entrar al que me interesa | 5 tarjetas con foto, nombre, descripción y enlace; cocinas con mayor protagonismo; cada servicio con página propia | Beatriz |
| HU-04 | Como visitante quiero saber cómo trabajan para confiar | Sección y página de proceso con 6 pasos del brief | Beatriz |
| HU-05 | Como visitante quiero ver proyectos sabiendo si son reales o renders | Cada proyecto muestra etiqueta "Instalado", "Render conceptual" o "Propuesta de diseño" | Catherin, Beatriz |
| HU-06 | Como visitante quiero dejar mis datos y fotos para pedir asesoría | Formulario de 6 campos (fotos opcionales, máx. 3 imágenes de 5 MB) + aceptación de tratamiento de datos; mensaje de éxito; datos validados por contrato | Catherin, Ana, Dennis, Beatriz |
| HU-07 | Como asesor de AVORA quiero que los leads queden guardados de forma segura | Lead en Firestore `leads`; el público no puede leerlos; honeypot y límite de peticiones | Dennis, Ana, Hanna |
| HU-08 | Como dueño quiero aparecer en búsquedas locales | Title/meta por página, H1 único, JSON-LD LocalBusiness, sitemap, robots | Beatriz, Elizabeth |
| HU-09 | Como dueño quiero agregar proyectos sin programar | Agregar un archivo `.md` en `src/content/proyectos/` publica el proyecto | Beatriz, Catherin |
| HU-10 | Como dueño quiero que la web sea segura | Cabeceras de seguridad, sin secretos en el repo, `npm audit` sin altas | Hanna |
| HU-11 | Como dueño quiero el código versionado y publicado | Repo privado en GitHub; preview en Vercel; dominio con guía DNS | Francheska, Gertrudis |
| HU-12 | Como visitante quiero ver muebles básicos de cocina y habitación con precio, medidas y material | Página `/muebles/` con tarjetas: nombre, categoría, medidas (ancho × alto × fondo en cm), material, precio de referencia en COP y botón "Cotizar" a WhatsApp; precios marcados como referenciales | Catherin, Beatriz |
| HU-13 | Como visitante quiero buscar y filtrar los muebles | Buscador por texto (nombre, material, medidas), filtro por categoría y orden por precio; contador de resultados anunciado a lectores de pantalla; mensaje cuando no hay resultados; la búsqueda queda en la URL (`?q=`) | Beatriz, Elizabeth |
| HU-14 | Como visitante quiero ver renders realistas en vez de bocetos | Sin ilustraciones SVG: renders del dueño (cocina, clóset, apartamento) y renders 3D del estudio (16 muebles + 3 ambientes); cada imagen con etiqueta visible "Render conceptual" o "Render 3D"; portada con carrusel que recorre la casa (6 ambientes, avance automático, pausa al pasar el mouse, sin animación con movimiento reducido) | Beatriz, Elizabeth |
| HU-15 | Como visitante quiero una web simple y elegante | Inicio en 6 pantallas completas que encajan al bajar; tipografía serif (Cormorant Garamond) + Manrope; paleta marfil, nogal, espresso y champán; fuentes servidas desde el propio dominio (CSP) | Beatriz, Elizabeth, Hanna |
| HU-16 | Como visitante quiero inspirarme con ambientes completos en vez de muebles sueltos con precio | Se retira `/muebles/` (redirige a `/ambientes/`) y el contrato `mueble`; `/ambientes/` muestra 9 renders de ambientes (3 del dueño y 6 generados con Gemini desde su cuenta), cada uno con etiqueta "Render conceptual", enlace a su servicio y botón "Quiero algo así" a WhatsApp; sin precios | Beatriz, Catherin, Elizabeth |
