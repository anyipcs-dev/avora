// Ambientes de la galería (renders; no se presentan como proyectos instalados).
// origen: 'avora' = render entregado por el dueño · 'gemini' = render generado con Gemini desde la cuenta del dueño
const amb = (id, datos) => ({ id, src: `/img/ambientes/${id}.webp`, ancho: 1344, alto: 756, ...datos });

export const AMBIENTES = [
  amb('cocina-l', { lugar: 'Cocina', origen: 'gemini', servicio: 'cocinas-integrales-medellin',
    mueble: 'Cocina integral', titulo: 'Cocina integral en L para apartamento', texto: 'Inferiores en nogal, superiores en arena hasta el techo y nicho para microondas.',
    alt: 'Cocina en L con muebles inferiores en nogal, superiores en tono arena y luz bajo los gabinetes' }),
  amb('cocina-nogal', { ancho: 1152, alto: 864, lugar: 'Cocina', origen: 'avora', servicio: 'cocinas-integrales-medellin',
    mueble: 'Cocina integral', titulo: 'Cocina integral lineal en nogal', texto: 'Gabinetes superiores e inferiores en nogal, cajonera central y luz cálida bajo los muebles.',
    alt: 'Cocina integral en nogal con mesón blanco, cajones al centro y luz bajo los gabinetes superiores' }),
  amb('sala', { lugar: 'Sala', origen: 'gemini', servicio: 'centros-de-entretenimiento',
    mueble: 'Centro de entretenimiento', titulo: 'Centro de entretenimiento para sala', texto: 'Mueble flotante en nogal, panel de listones detrás del televisor y repisas iluminadas.',
    alt: 'Centro de entretenimiento flotante en nogal para sala, con panel de listones y repisas con luz cálida' }),
  amb('habitacion', { lugar: 'Habitación', origen: 'gemini', servicio: 'closets-a-medida-medellin',
    mueble: 'Clóset', titulo: 'Clóset para habitación', texto: 'Clóset de piso a techo en nogal y arena, con mesas de noche a juego.',
    alt: 'Clóset de piso a techo en nogal y puertas color arena para habitación principal' }),
  amb('comedor', { lugar: 'Comedor', origen: 'gemini', servicio: 'mobiliario-personalizado',
    mueble: 'Mueble de pared a pared', titulo: 'Mueble de pared a pared para comedor', texto: 'Aparador con torres color arena y un nicho central en nogal con luz cálida.',
    alt: 'Mueble de pared a pared para comedor, en tono arena con nicho central en nogal iluminado' }),
  amb('estudio', { lugar: 'Estudio', origen: 'gemini', servicio: 'escritorios-y-zonas-de-trabajo',
    mueble: 'Escritorio flotante', titulo: 'Escritorio flotante para estudio', texto: 'Escritorio en nogal, cajonera color arena y biblioteca con repisas iluminadas.',
    alt: 'Escritorio flotante en nogal para estudio, con cajonera y biblioteca iluminada' }),
  amb('vestidor', { lugar: 'Habitación', origen: 'gemini', servicio: 'closets-a-medida-medellin',
    mueble: 'Vestier', titulo: 'Vestier abierto para habitación', texto: 'Módulos en nogal con zona para colgar, cajones y zapatero iluminado.',
    alt: 'Vestier abierto en nogal con barras para colgar, cajones y zapatero iluminado' }),
  amb('closet-nogal', { ancho: 864, alto: 1152, lugar: 'Habitación', origen: 'avora', servicio: 'closets-a-medida-medellin',
    mueble: 'Clóset', titulo: 'Clóset en nogal para habitación', texto: 'Cuatro puertas altas y seis cajones para ropa doblada.',
    alt: 'Clóset de piso a techo en nogal con cuatro puertas y seis cajones' }),
  amb('apartamento', { ancho: 1200, alto: 896, lugar: 'Apartamento', origen: 'avora', servicio: 'mobiliario-personalizado',
    mueble: 'Cocina y escritorio', titulo: 'Cocina y escritorio integrados para apartamento', texto: 'Cocina, sala y zona de trabajo que comparten el mismo espacio.',
    alt: 'Apartamento pequeño con cocina en tonos arena y madera, nicho para microondas y escritorio flotante' }),
];

// detalle = lo que sigue al mueble en el título (ej. "para sala", "lineal en nogal")
for (const a of AMBIENTES) a.detalle = a.titulo.slice(a.mueble.length).trim();

export const RENDERS = Object.fromEntries(AMBIENTES.map((a) => [a.id, a]));

// Orden del carrusel de la portada: un recorrido por la casa.
export const CARRUSEL = ['cocina-nogal', 'sala', 'habitacion', 'comedor', 'estudio', 'vestidor'].map((k) => RENDERS[k]);
