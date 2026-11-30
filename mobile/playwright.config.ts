import { defineConfig, devices } from '@playwright/test';

// Os testes usam a API de verdade: o servidor de teste do PetCare (Next.js com
// banco PGlite em memória e dados de demonstração). Requer `next build` no
// projeto web. PETCARE_DIR aponta para ele (padrão: a raiz do repositório).
const appPort = process.env.E2E_PORT ?? '5199';
const apiPort = process.env.E2E_API_PORT ?? '3299';
const baseURL = `http://localhost:${appPort}`;
const apiURL = `http://127.0.0.1:${apiPort}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    locale: 'pt-BR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: [
    {
      command: 'node scripts/test-server.mjs',
      cwd: process.env.PETCARE_DIR ?? '..',
      url: `${apiURL}/login`,
      env: { TEST_SERVER_PORT: apiPort },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `npm run dev -- --port ${appPort} --strictPort`,
      url: baseURL,
      env: { PETCARE_API_URL: apiURL },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
