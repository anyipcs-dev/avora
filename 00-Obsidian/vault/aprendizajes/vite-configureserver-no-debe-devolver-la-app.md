---
titulo: Vite configureServer no debe devolver la app
agente: ana
tipo: aprendizaje
fecha: 2026-12-05
estado: activa
---

# Vite configureServer no debe devolver la app

Si configureServer devuelve el resultado de server.middlewares.use, Vite lo llama como post-hook y falla con "Cannot read properties of undefined (reading url)". Envolver en llaves.

Relacionado: [[agentes/ana|ana]]
