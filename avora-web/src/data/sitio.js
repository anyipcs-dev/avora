// Datos de marca AVORA. Todo lo marcado PROVISIONAL debe confirmarlo el dueño.
export const SITIO = {
  nombre: 'AVORA',
  url: 'https://somosavora.com',
  eslogan: 'Diseño de soluciones inteligentes',
  correo: 'hola@somosavora.com',
  instagram: { usuario: '@cocinasintegralesmed', url: 'https://www.instagram.com/cocinasintegralesmed/' },
  cobertura: 'Medellín, área metropolitana del Valle de Aburrá y Oriente Antioqueño',
  zonas: ['Medellín', 'Valle de Aburrá', 'Oriente Antioqueño'],
  // Número desde variable de entorno de build (PUBLIC_WHATSAPP_NUMBER). Si falta, los botones llevan a /contacto/.
  whatsapp: (import.meta.env?.PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, ''),
  mensajeWhatsapp: 'Hola AVORA, quiero diseñar mi espacio. Me gustaría recibir asesoría sobre mi proyecto y conocer el proceso.',
  logoProvisional: true, // PROVISIONAL: reemplazar por el logo oficial en /public/logo/avora.svg
};

export const NAV = [
  { href: '/servicios/', texto: 'Servicios' },
  { href: '/ambientes/', texto: 'Ambientes' },
  { href: '/proyectos/', texto: 'Proyectos' },
  { href: '/proceso/', texto: 'Proceso' },
  { href: '/nosotros/', texto: 'Nosotros' },
  { href: '/contacto/', texto: 'Contacto' },
];

export const BENEFICIOS = [
  { icono: 'medida', titulo: 'Diseño a tu medida', texto: 'Cada mueble se piensa para tus dimensiones, tus necesidades y tu forma de vivir. Nada de soluciones estándar.' },
  { icono: 'espacio', titulo: 'Optimización inteligente del espacio', texto: 'Aprovechamos cada centímetro, especialmente en apartamentos pequeños, VIS y VIP.' },
  { icono: 'cubo', titulo: 'Visualización 3D antes de fabricar', texto: 'Ves cómo quedará tu espacio antes de empezar, para decidir con tranquilidad.' },
  { icono: 'acompanamiento', titulo: 'Acompañamiento durante el proyecto', texto: 'Te orientamos desde la idea hasta la instalación: distribución, materiales y acabados.' },
];

export const PROCESO = [
  { titulo: 'Cuéntanos tu proyecto', texto: 'Escríbenos qué espacio quieres transformar, qué necesitas y, si puedes, comparte fotos o medidas aproximadas.' },
  { titulo: 'Conocemos tu espacio', texto: 'Conversamos para entender tus necesidades. Según el proyecto, programamos una visita para tomar medidas.' },
  { titulo: 'Diseñamos tu solución', texto: 'Desarrollamos una propuesta personalizada: distribución, funcionalidad, materiales y acabados.' },
  { titulo: 'Visualiza tu proyecto', texto: 'Te presentamos el diseño en 3D para que entiendas cómo se verá antes de fabricar.' },
  { titulo: 'Aprobación y fabricación', texto: 'Con el diseño, el presupuesto y las condiciones aprobadas, avanzamos con el desarrollo técnico y la fabricación.' },
  { titulo: 'Instalación y entrega', texto: 'Montamos e instalamos tu mobiliario y te entregamos el espacio listo para disfrutar.' },
];
export const NOTA_PROCESO = 'Los tiempos, las condiciones y el alcance de cada etapa se definen según tu proyecto.';
