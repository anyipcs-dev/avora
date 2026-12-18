// Elizabeth · Agente 5 — pruebas UX con Chromium + Playwright.
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'test/ux',
  timeout: 45_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: '../05-Elizabeth-UXUI/reportes/playwright' }]],
  use: { baseURL: process.env.UX_URL || 'http://localhost:4321', screenshot: 'only-on-failure', locale: 'es-CO', reducedMotion: 'reduce' },
  projects: [
    { name: 'movil', use: { ...devices['Pixel 7'], browserName: 'chromium' } },
    { name: 'escritorio', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
  ],
  webServer: process.env.UX_URL ? undefined : { command: 'npm run dev', port: 4321, reuseExistingServer: true, timeout: 60_000 },
});
