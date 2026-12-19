// Catálogo de muebles básicos (cumple mueble.schema.json de Catherin).
// PROVISIONAL: precios y medidas de referencia. Reemplázalos por la lista oficial de AVORA.
// Precio en pesos colombianos (COP). Medidas en centímetros: ancho × alto × fondo.

export const PRECIOS_PROVISIONALES = true;

export const CATEGORIAS = [
  { clave: 'cocina', nombre: 'Cocina' },
  { clave: 'habitacion', nombre: 'Habitación' },
];

const RH = 'Melamina RH';
const COLORES = ['Blanco', 'Arena', 'Grafito', 'Madera clara'];

export const MUEBLES = [
  // ---------- Cocina ----------
  { id: 'inferior-2-puertas', nombre: 'Mueble inferior de 2 puertas', categoria: 'cocina',
    descripcion: 'Módulo base para cocina con un entrepaño interior. Ideal debajo del mesón.',
    medidas: { ancho: 80, alto: 85, fondo: 56 }, material: RH, acabados: COLORES, precio: 420000, puertas: 2, entrepanos: 1 },
  { id: 'inferior-lavaplatos', nombre: 'Mueble bajo lavaplatos', categoria: 'cocina',
    descripcion: 'Módulo base con espacio libre para la tubería del lavaplatos.',
    medidas: { ancho: 100, alto: 85, fondo: 56 }, material: RH, acabados: COLORES, precio: 480000, puertas: 2 },
  { id: 'cajonero-3', nombre: 'Cajonero de 3 cajones', categoria: 'cocina',
    descripcion: 'Módulo base con tres cajones para cubiertos, ollas y utensilios.',
    medidas: { ancho: 60, alto: 85, fondo: 56 }, material: RH, acabados: COLORES, precio: 560000, cajones: 3 },
  { id: 'superior-2-puertas', nombre: 'Mueble superior de 2 puertas', categoria: 'cocina',
    descripcion: 'Módulo aéreo para vajilla y alimentos, con un entrepaño.',
    medidas: { ancho: 80, alto: 70, fondo: 32 }, material: RH, acabados: COLORES, precio: 340000, puertas: 2, entrepanos: 1, pared: true },
  { id: 'superior-1-puerta', nombre: 'Mueble superior de 1 puerta', categoria: 'cocina',
    descripcion: 'Módulo aéreo angosto para completar espacios pequeños.',
    medidas: { ancho: 40, alto: 70, fondo: 32 }, material: RH, acabados: COLORES, precio: 210000, puertas: 1, entrepanos: 1, pared: true },
  { id: 'alacena', nombre: 'Alacena alta', categoria: 'cocina',
    descripcion: 'Despensa de piso a techo con entrepaños para almacenar alimentos.',
    medidas: { ancho: 60, alto: 210, fondo: 56 }, material: RH, acabados: COLORES, precio: 890000, puertas: 2, entrepanos: 4 },
  { id: 'torre-microondas', nombre: 'Torre para microondas', categoria: 'cocina',
    descripcion: 'Mueble alto con nicho abierto para microondas, puerta superior y cajón inferior.',
    medidas: { ancho: 60, alto: 200, fondo: 56 }, material: RH, acabados: COLORES, precio: 820000, puertas: 1, cajones: 1, entrepanos: 1 },
  { id: 'repisa-cocina', nombre: 'Repisa flotante de cocina', categoria: 'cocina',
    descripcion: 'Repisa abierta para tener a mano especias y objetos de uso diario.',
    medidas: { ancho: 80, alto: 25, fondo: 25 }, material: RH, acabados: ['Madera clara', 'Grafito'], precio: 120000, entrepanos: 1, pared: true },

  // ---------- Habitación ----------
  { id: 'closet-2-puertas', nombre: 'Clóset de 2 puertas', categoria: 'habitacion',
    descripcion: 'Clóset con zona para colgar, entrepaños y maletero superior.',
    medidas: { ancho: 100, alto: 240, fondo: 60 }, material: RH, acabados: COLORES, precio: 1350000, puertas: 2, entrepanos: 3, colgar: true },
  { id: 'closet-3-puertas', nombre: 'Clóset de 3 puertas', categoria: 'habitacion',
    descripcion: 'Clóset con zona para colgar, cajones interiores, entrepaños y maletero.',
    medidas: { ancho: 150, alto: 240, fondo: 60 }, material: RH, acabados: COLORES, precio: 1890000, puertas: 3, cajones: 2, entrepanos: 3, colgar: true },
  { id: 'mesa-de-noche', nombre: 'Mesa de noche de 2 cajones', categoria: 'habitacion',
    descripcion: 'Mesa de noche compacta con dos cajones.',
    medidas: { ancho: 45, alto: 50, fondo: 40 }, material: RH, acabados: COLORES, precio: 260000, cajones: 2 },
  { id: 'mesa-de-noche-flotante', nombre: 'Mesa de noche flotante', categoria: 'habitacion',
    descripcion: 'Mesa de noche colgada en la pared con un cajón; deja el piso libre.',
    medidas: { ancho: 45, alto: 25, fondo: 35 }, material: RH, acabados: COLORES, precio: 210000, cajones: 1, pared: true },
  { id: 'comoda-4-cajones', nombre: 'Cómoda de 4 cajones', categoria: 'habitacion',
    descripcion: 'Cómoda para ropa doblada con cuatro cajones amplios.',
    medidas: { ancho: 80, alto: 90, fondo: 45 }, material: RH, acabados: COLORES, precio: 690000, cajones: 4 },
  { id: 'escritorio-flotante', nombre: 'Escritorio flotante', categoria: 'habitacion',
    descripcion: 'Escritorio colgado en la pared con un cajón, para trabajar o estudiar.',
    medidas: { ancho: 120, alto: 20, fondo: 50 }, material: RH, acabados: COLORES, precio: 380000, cajones: 1, pared: true },
  { id: 'biblioteca', nombre: 'Biblioteca abierta', categoria: 'habitacion',
    descripcion: 'Estantería abierta con cuatro entrepaños para libros y objetos.',
    medidas: { ancho: 80, alto: 180, fondo: 30 }, material: RH, acabados: COLORES, precio: 520000, entrepanos: 4 },
  { id: 'zapatero', nombre: 'Zapatero de 2 puertas', categoria: 'habitacion',
    descripcion: 'Mueble bajo con entrepaños para organizar el calzado.',
    medidas: { ancho: 80, alto: 100, fondo: 35 }, material: RH, acabados: COLORES, precio: 450000, puertas: 2, entrepanos: 3 },
];

export const formatoPrecio = (n) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);
export const textoMedidas = (m) => `${m.ancho} × ${m.alto} × ${m.fondo} cm`;

// Color con el que se muestra cada mueble en su render 3D de referencia (debe estar en sus acabados).
export const ACABADO_RENDER = {
  'inferior-2-puertas': 'Grafito', 'inferior-lavaplatos': 'Madera clara', 'cajonero-3': 'Grafito',
  'superior-2-puertas': 'Arena', 'superior-1-puerta': 'Arena', alacena: 'Madera clara',
  'torre-microondas': 'Grafito', 'repisa-cocina': 'Madera clara',
  'closet-2-puertas': 'Madera clara', 'closet-3-puertas': 'Arena', 'mesa-de-noche': 'Madera clara',
  'mesa-de-noche-flotante': 'Blanco', 'comoda-4-cajones': 'Arena', 'escritorio-flotante': 'Madera clara',
  biblioteca: 'Blanco', zapatero: 'Grafito',
};
