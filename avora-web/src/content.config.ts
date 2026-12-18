import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Refleja el contrato proyecto.schema.json (Catherin). Agregar un proyecto = agregar un .md aquí.
const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/proyectos' }),
  schema: z.object({
    titulo: z.string().max(100),
    servicio: z.enum(['cocinas', 'closets', 'entretenimiento', 'escritorios', 'personalizado']),
    tipo: z.enum(['instalado', 'render-conceptual', 'propuesta']),
    imagen: z.string(),
    imagenAntes: z.string().optional(),
    necesidad: z.string().max(400),
    municipio: z.string().optional(),
    destacado: z.boolean().default(false),
  }),
});
export const collections = { proyectos };
