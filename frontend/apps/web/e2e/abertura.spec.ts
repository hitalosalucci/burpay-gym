import { test } from '@playwright/test';
import { entrarComo, expect, url } from './apoio';

/** Abertura do app, boas-vindas do aluno e editor da abertura no painel (ADR 0022). */
test.describe('abertura e boas-vindas', () => {
  test('primeira entrada: a abertura vira o onboarding com apelido e tema (Maré)', async ({
    page,
  }) => {
    await page.goto(url.mare('/sign-in'));
    await entrarComo(page, 'am-helena');
    const r = await page.request.put(url.mare('/api/dev/sessao?academia=mare'), {
      data: { academia: 'mare', boasVindas: 'pendente' },
    });
    expect(r.ok()).toBe(true);
    await page.evaluate(() => sessionStorage.clear());
    await page.goto(url.mare('/'));

    const boasVindas = page.getByRole('dialog', { name: 'Como a gente te chama?' });
    await expect(boasVindas).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'claro');
    await boasVindas.getByRole('button', { name: 'Outro' }).click();
    await boasVindas.getByLabel('Como quer ser chamado').fill('Lena');
    await boasVindas.getByRole('button', { name: 'Escuro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'escuro');
    await boasVindas.getByRole('button', { name: 'ENTRAR NO APP' }).click();

    await expect(boasVindas).toBeHidden();
    await expect(page.getByText(/, Lena$/)).toBeVisible();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'escuro');
    await expect(page.getByRole('dialog', { name: 'Como a gente te chama?' })).toHaveCount(0);
  });

  test('o dono muda a abertura e o aluno vê a animação nova (Usina)', async ({ page }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-marcos');
    await page.goto(url.usina('/dashboard/brand'));
    await page.getByRole('button', { name: 'Gradiente' }).click();
    await page.getByRole('button', { name: 'Termina em: #FFFFFF' }).click();
    await expect(page.getByText('O fundo apaga o símbolo')).toBeVisible();
    await expect(page.getByRole('button', { name: /PUBLICAR/ })).toBeDisabled();

    await page.getByRole('button', { name: 'Outra cor' }).click();
    await page.getByRole('radio', { name: 'Pulso' }).click();
    await page.getByRole('button', { name: /PUBLICAR/ }).click();
    await expect(page.getByText('Marca publicada')).toBeVisible();

    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-rafa');
    await page.evaluate(() => sessionStorage.clear());
    // A abertura dura meio segundo com movimento reduzido: anota a animação assim que ela entra.
    await page.addInitScript(() => {
      const vistas: string[] = [];
      (window as unknown as { animacoesVistas: string[] }).animacoesVistas = vistas;
      new MutationObserver(() => {
        document
          .querySelectorAll('[data-abertura] [data-animacao]')
          .forEach((el) => vistas.push(el.getAttribute('data-animacao') ?? ''));
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto(url.usina('/'));
    await expect
      .poll(() =>
        page.evaluate(() => (window as unknown as { animacoesVistas: string[] }).animacoesVistas),
      )
      .toContain('pulso');
    await expect(page.locator('[data-abertura]')).toHaveCount(0);
    await expect(page.getByText(/, Rafa$/)).toBeVisible();
  });

  test('endereço antigo, em português, redireciona para o novo', async ({ page }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-rafa');
    await page.goto(url.usina('/agenda?dia=2026-12-10'));
    await expect(page).toHaveURL(url.usina('/schedule?day=2026-12-10'));
  });
});
