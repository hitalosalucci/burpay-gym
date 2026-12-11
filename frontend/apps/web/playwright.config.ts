import { defineConfig, devices } from '@playwright/test';

/** E2E contra build de produção com dados mock e relógio fixo (ADR 0015). */
const PORTA = 3100;
export const RAIZ = `localhost:${PORTA}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  // Movimento reduzido: a abertura do app (ADR 0022) dura meio segundo e os fluxos não esperam.
  use: { trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [
    { name: 'iphone-webkit', use: { ...devices['iPhone 15'] } },
    { name: 'android-chromium', use: { ...devices['Pixel 7'] } },
    {
      name: 'desktop-chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `pnpm build && pnpm exec next start -H :: -p ${PORTA}`,
    url: `http://${RAIZ}/`,
    timeout: 300_000,
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_PUBLIC_DOMINIO_RAIZ: RAIZ,
      // Sem academia padrão: os specs cobrem a tabela de endereços do ADR 0004 (busca na raiz).
      NEXT_PUBLIC_ACADEMIA_PADRAO: '',
      NEXT_PUBLIC_BARRA_DEV: '1',
      PERMITIR_MOCK_EM_PRODUCAO: '1',
      SESSAO_SEGREDO_DEV: 'segredo-do-e2e',
    },
  },
});
