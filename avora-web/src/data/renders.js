// Renders de ambientes (todos son visualizaciones conceptuales, no proyectos instalados).
// origen: 'avora' = render entregado por el dueño · 'estudio' = render 3D generado con scripts/renders.mjs
export const RENDERS = {
  cocina: { src: '/img/renders/cocina-nogal.webp', ancho: 1152, alto: 864, lugar: 'Cocina', origen: 'avora',
    alt: 'Render conceptual de cocina integral en nogal con mesón blanco, cajones al centro y luz bajo los gabinetes superiores' },
  closet: { src: '/img/renders/closet-nogal.webp', ancho: 864, alto: 1152, lugar: 'Habitación', origen: 'avora',
    alt: 'Render conceptual de clóset de piso a techo en nogal con cuatro puertas y seis cajones' },
  apartamento: { src: '/img/renders/apartamento-estudio.webp', ancho: 1200, alto: 896, lugar: 'Apartamento', origen: 'avora',
    alt: 'Render conceptual de apartamento pequeño con cocina en tonos arena y madera, nicho para microondas y escritorio flotante' },
  entretenimiento: { src: '/img/renders/entretenimiento.webp', ancho: 1400, alto: 1050, lugar: 'Sala', origen: 'estudio',
    alt: 'Render 3D conceptual de centro de entretenimiento flotante con panel de listones en nogal' },
  escritorio: { src: '/img/renders/escritorio.webp', ancho: 1400, alto: 1050, lugar: 'Estudio', origen: 'estudio',
    alt: 'Render 3D conceptual de escritorio flotante en nogal con cajonera y repisas iluminadas' },
  personalizado: { src: '/img/renders/personalizado.webp', ancho: 1400, alto: 1050, lugar: 'Mueble a medida', origen: 'estudio',
    alt: 'Render 3D conceptual de mueble de pared a pared con torres en tono arena y nicho central en nogal iluminado' },
};

// Orden del carrusel de la portada: un recorrido por la casa.
export const CARRUSEL = ['cocina', 'closet', 'apartamento', 'entretenimiento', 'escritorio', 'personalizado'].map((k) => RENDERS[k]);
