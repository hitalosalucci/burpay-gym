import { test } from '@playwright/test';
import { entrarComo, expect, url } from './apoio';

/** Fluxos da gestão (Fase 6). Cada teste tem contexto próprio: os ajustes do dono não vazam. */

test.describe('gestão', () => {
  test('fluxo 6 · o dono muda "quem vai na aula" e o aluno vê na agenda (Usina)', async ({
    page,
  }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-rafa');
    await page.goto(url.usina('/schedule'));
    await expect(page.getByText(/\d+ vão/).first()).toBeVisible();

    await entrarComo(page, 'us-marcos');
    await page.goto(url.usina('/dashboard/rules'));
    await page.getByRole('button', { name: 'Só o número' }).click();
    await page.getByRole('button', { name: 'SALVAR REGRAS' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Salvo.' })).toBeVisible();

    await entrarComo(page, 'us-rafa');
    await page.goto(url.usina('/schedule'));
    await expect(page.getByText(/\d+ confirmados/).first()).toBeVisible();
    await expect(page.getByText(/\d+ vão/)).toHaveCount(0);
  });

  test('fluxo 8 · professor não abre o financeiro até o dono liberar (Usina)', async ({ page }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-bia');
    await page.goto(url.usina('/dashboard/finance'));
    await expect(page.getByRole('heading', { name: /área fechada para você/i })).toBeVisible();

    await entrarComo(page, 'us-marcos');
    await page.goto(url.usina('/dashboard/team'));
    await page.getByRole('switch', { name: 'Ver financeiro · professor' }).click();
    await page.getByRole('button', { name: 'SALVAR PERMISSÕES' }).click();
    await expect(page.getByText('Permissões salvas. Já valem para a equipe.')).toBeVisible();

    await entrarComo(page, 'us-bia');
    await page.goto(url.usina('/dashboard/finance'));
    await expect(page.getByRole('heading', { name: /^financeiro$/i })).toBeVisible();
  });

  test('marca com contraste baixo não publica (Maré)', async ({ page }) => {
    await page.goto(url.mare('/sign-in'));
    await entrarComo(page, 'am-paula');
    await page.goto(url.mare('/dashboard/brand'));
    await page.getByLabel('Código da cor').fill('#785FFF');
    await expect(page.getByRole('button', { name: /PUBLICAR PARA/ })).toBeDisabled();
  });
});
