// Municipios que atiende AVORA (lista del formulario). Debe coincidir con el enum de lead.schema.json (Catherin).
export const MUNICIPIOS = [
  { grupo: 'Medellín y Área Metropolitana', opciones: ['Medellín', 'Barbosa', 'Bello', 'Caldas', 'Copacabana', 'Envigado', 'Girardota', 'Itagüí', 'La Estrella', 'Sabaneta'] },
  { grupo: 'Oriente Antioqueño', opciones: ['Abejorral', 'Alejandría', 'Argelia', 'Cocorná', 'Concepción', 'El Carmen de Viboral', 'El Peñol', 'El Retiro', 'El Santuario', 'Granada', 'Guarne', 'Guatapé', 'La Ceja', 'La Unión', 'Marinilla', 'Nariño', 'Rionegro', 'San Carlos', 'San Francisco', 'San Luis', 'San Rafael', 'San Vicente Ferrer', 'Sonsón'] },
];
export const OTRO = 'Otro';
export const LISTA_MUNICIPIOS = [...MUNICIPIOS.flatMap((g) => g.opciones), OTRO];
