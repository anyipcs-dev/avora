// Ambientes en render (todos son visualizaciones conceptuales, no proyectos instalados).
// origen: 'avora' = render entregado por el dueño · 'gemini' = render generado con Gemini desde la cuenta del dueño
const amb = (id, datos) => ({ id, src: `/img/ambientes/${id}.webp`, ancho: 1344, alto: 756, ...datos });

export const AMBIENTES = [
  amb('cocina-l', { lugar: 'Cocina', origen: 'gemini', servicio: 'cocinas-integrales-medellin',
    titulo: 'Cocina en L para apartamento', texto: 'Inferiores en nogal, superiores en arena hasta el techo y nicho para microondas.',
    alt: 'Render conceptual de cocina en L con muebles inferiores en nogal, superiores en tono arena y luz bajo los gabinetes' }),
  amb('cocina-nogal', { ancho: 1152, alto: 864, lugar: 'Cocina', origen: 'avora', servicio: 'cocinas-integrales-medellin',
    titulo: 'Cocina lineal en nogal', texto: 'Gabinetes superiores e inferiores en nogal, cajonera central y luz cálida bajo los muebles.',
    alt: 'Render conceptual de cocina integral en nogal con mesón blanco, cajones al centro y luz bajo los gabinetes superiores' }),
  amb('sala', { lugar: 'Sala', origen: 'gemini', servicio: 'centros-de-entretenimiento',
    titulo: 'Sala con centro de entretenimiento', texto: 'Mueble flotante en nogal, panel de listones detrás del televisor y repisas iluminadas.',
    alt: 'Render conceptual de sala con centro de entretenimiento flotante en nogal, panel de listones y repisas con luz cálida' }),
  amb('habitacion', { lugar: 'Habitación', origen: 'gemini', servicio: 'closets-a-medida-medellin',
    titulo: 'Habitación con clóset a medida', texto: 'Clóset de piso a techo en nogal y arena, con mesas de noche a juego.',
    alt: 'Render conceptual de habitación principal con clóset de piso a techo en nogal y puertas color arena' }),
  amb('comedor', { lugar: 'Comedor', origen: 'gemini', servicio: 'mobiliario-personalizado',
    titulo: 'Comedor con mueble de pared a pared', texto: 'Aparador con torres color arena y un nicho central en nogal con luz cálida.',
    alt: 'Render conceptual de comedor con mueble de pared a pared en tono arena y nicho central en nogal iluminado' }),
  amb('estudio', { lugar: 'Estudio', origen: 'gemini', servicio: 'escritorios-y-zonas-de-trabajo',
    titulo: 'Estudio con escritorio flotante', texto: 'Escritorio en nogal, cajonera color arena y biblioteca con repisas iluminadas.',
    alt: 'Render conceptual de zona de estudio con escritorio flotante en nogal, cajonera y biblioteca iluminada' }),
  amb('vestidor', { lugar: 'Vestidor', origen: 'gemini', servicio: 'closets-a-medida-medellin',
    titulo: 'Vestidor abierto', texto: 'Módulos en nogal con zona para colgar, cajones y zapatero iluminado.',
    alt: 'Render conceptual de vestidor abierto en nogal con barras para colgar, cajones y zapatero iluminado' }),
  amb('closet-nogal', { ancho: 864, alto: 1152, lugar: 'Habitación', origen: 'avora', servicio: 'closets-a-medida-medellin',
    titulo: 'Clóset en nogal', texto: 'Cuatro puertas altas y seis cajones para ropa doblada.',
    alt: 'Render conceptual de clóset de piso a techo en nogal con cuatro puertas y seis cajones' }),
  amb('apartamento', { ancho: 1200, alto: 896, lugar: 'Apartamento', origen: 'avora', servicio: 'mobiliario-personalizado',
    titulo: 'Apartamento con cocina y estudio', texto: 'Cocina, sala y zona de trabajo que comparten el mismo espacio.',
    alt: 'Render conceptual de apartamento pequeño con cocina en tonos arena y madera, nicho para microondas y escritorio flotante' }),
];

export const RENDERS = Object.fromEntries(AMBIENTES.map((a) => [a.id, a]));

// Orden del carrusel de la portada: un recorrido por la casa.
export const CARRUSEL = ['cocina-nogal', 'sala', 'habitacion', 'comedor', 'estudio', 'vestidor'].map((k) => RENDERS[k]);
