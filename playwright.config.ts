import { defineConfig } from '@playwright/test'

const PORT = 4183
const reutilizarBuild = process.env.SIN_BUILD === '1'
const servir = 'node scripts/preview-static.mjs'

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: '100%',
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'es-ES',
    timezoneId: 'Europe/Madrid',
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'sitio', testMatch: 'sitio/**/*.spec.ts' },
    {
      name: 'movil',
      testMatch: 'paginas/**/*.spec.ts',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'tableta',
      testMatch: 'paginas/**/*.spec.ts',
      use: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true },
    },
    { name: 'escritorio', testMatch: 'paginas/**/*.spec.ts', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: reutilizarBuild ? servir : `node tests/utils/construir.mjs && ${servir}`,
    env: { PORT: String(PORT) },
    port: PORT,
    timeout: 300_000,
    reuseExistingServer: false,
  },
})
