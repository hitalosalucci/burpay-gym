import { expect, type Page } from '@playwright/test';
import { RAIZ } from '../playwright.config';

/** Endereços das academias de exemplo no servidor do E2E. */
export const url = {
  plataforma: (c = '/') => `http://${RAIZ}${c}`,
  usina: (c = '/') => `http://usinabox.${RAIZ}${c}`,
  forja: (c = '/') => `http://forja.${RAIZ}${c}`,
  boxprata: (c = '/') => `http://boxprata.${RAIZ}${c}`,
  mare: (c = '') => `http://${RAIZ}/mare${c}`,
  admin: (c = '/') => `http://admin.${RAIZ}${c}`,
};

/** Entra como uma pessoa de exemplo pela barra de desenvolvimento. */
export async function entrarComo(page: Page, contaId: string) {
  await page.getByRole('button', { name: 'Abrir barra de desenvolvimento' }).click();
  // A barra troca a sessão e recarrega. Espera a página nova carregar (não só começar), senão o
  // próximo goto corta a navegação (ERR_ABORTED). Sem networkidle: o service worker baixa o
  // pré-cache.
  await Promise.all([
    page.waitForEvent('load'),
    page.locator(`[data-pessoa="${contaId}"]`).click(),
  ]);
}

export async function corPrincipal(page: Page) {
  return page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
  );
}

export { expect };
