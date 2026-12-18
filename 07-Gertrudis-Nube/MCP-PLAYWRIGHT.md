# MCP `playwright-gertrudis` (Chromium + Playwright)

Registrado en `.mcp.json` de la raíz:
`npx -y @playwright/mcp@0.0.86 --browser chromium --user-data-dir .playwright-profiles/gertrudis`

- Abre un **Chromium propio de este agente** (perfil separado en `.playwright-profiles/gertrudis`, ignorado por git) y lo maneja con mouse y teclado (clics, escritura, teclas, capturas).
- Uso: Vercel (https://vercel.com) para verificar despliegues, dominios y variables.
- **Primer uso:** si el sitio pide iniciar sesión, la ventana se queda abierta y **tú** inicias sesión. El perfil recuerda la sesión. El agente nunca escribe contraseñas, códigos ni tokens.
- Instalar el navegador la primera vez: `npx playwright install chromium`.
