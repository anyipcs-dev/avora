// Municipios que atiende AVORA: Medellín, Área Metropolitana del Valle de Aburrá y Oriente Antioqueño.
// La lista del formulario va en orden alfabético y termina en "Otro". Debe coincidir con el enum de lead.schema.json (Catherin).
export const AREA_METROPOLITANA = ['Medellín', 'Barbosa', 'Bello', 'Caldas', 'Copacabana', 'Envigado', 'Girardota', 'Itagüí', 'La Estrella', 'Sabaneta'];
export const ORIENTE = ['Abejorral', 'Alejandría', 'Argelia', 'Cocorná', 'Concepción', 'El Carmen de Viboral', 'El Peñol', 'El Retiro', 'El Santuario', 'Granada', 'Guarne', 'Guatapé', 'La Ceja', 'La Unión', 'Marinilla', 'Nariño', 'Rionegro', 'San Carlos', 'San Francisco', 'San Luis', 'San Rafael', 'San Vicente Ferrer', 'Sonsón'];
export const MUNICIPIOS = [...AREA_METROPOLITANA, ...ORIENTE].sort((a, b) => a.localeCompare(b, 'es'));
export const OTRO = 'Otro';
export const LISTA_MUNICIPIOS = [...MUNICIPIOS, OTRO];
