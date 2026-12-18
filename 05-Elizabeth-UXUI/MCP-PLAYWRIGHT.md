# MCP `playwright-elizabeth` (Chromium + Playwright)

Registrado en `.mcp.json` de la raíz:
`npx -y @playwright/mcp@0.0.86 --browser chromium --user-data-dir .playwright-profiles/elizabeth`

- Abre un **Chromium propio de este agente** (perfil separado en `.playwright-profiles/elizabeth`, ignorado por git) y lo maneja con mouse y teclado (clics, escritura, teclas, capturas).
- Uso: la web AVORA (http://localhost:4321 o la URL de preview) para navegar sus pestañas con mouse y teclado y enviar el formulario de prueba.
- **Primer uso:** si el sitio pide iniciar sesión, la ventana se queda abierta y **tú** inicias sesión. El perfil recuerda la sesión. El agente nunca escribe contraseñas, códigos ni tokens.
- Instalar el navegador la primera vez: `npx playwright install chromium`.
