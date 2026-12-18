# MCP `playwright-beatriz` (Chromium + Playwright)

Registrado en `.mcp.json` de la raíz:
`npx -y @playwright/mcp@0.0.86 --browser chromium --user-data-dir .playwright-profiles/beatriz`

- Abre un **Chromium propio de este agente** (perfil separado en `.playwright-profiles/beatriz`, ignorado por git) y lo maneja con mouse y teclado (clics, escritura, teclas, capturas).
- Uso: ChatGPT (https://chatgpt.com) y Canva (https://www.canva.com) para bocetos, moodboards y piezas 3D de apoyo.
- **Primer uso:** si el sitio pide iniciar sesión, la ventana se queda abierta y **tú** inicias sesión. El perfil recuerda la sesión. El agente nunca escribe contraseñas, códigos ni tokens.
- Instalar el navegador la primera vez: `npx playwright install chromium`.
