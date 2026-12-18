// Chat con la memoria: busca notas relevantes en la bóveda y responde citándolas.
import { buscar, listar } from '../memory-mcp/vault.mjs';
import { correrClaude } from '../../00-Reina-Isabel/orquestador/comun.mjs';

export async function preguntarMemoria(pregunta) {
  let notas = buscar(pregunta, 8);
  if (!notas.length) notas = listar().slice(0, 8);
  const contexto = notas.map((n) => `### [[${n.ruta.replace(/\.md$/, '')}]]\n${n.cuerpo.slice(0, 1200)}`).join('\n\n');
  try {
    const respuesta = await correrClaude(
      `Eres el agente Obsidian, la memoria del equipo AVORA. Responde en español, breve, usando SOLO estas notas y citándolas como [[ruta]]. Si la respuesta no está en la memoria, dilo.\n\nNOTAS:\n${contexto}\n\nPREGUNTA: ${pregunta}`,
      { maxTurns: 1 });
    return { respuesta, fuentes: notas.map((n) => n.ruta) };
  } catch (e) {
    return { respuesta: `(Claude no disponible: ${e.message}). Notas relacionadas:\n` + notas.map((n) => `- ${n.ruta}`).join('\n'), fuentes: notas.map((n) => n.ruta) };
  }
}
