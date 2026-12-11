import { test, type Page } from '@playwright/test';
import { entrarComo, expect, url } from './apoio';

/** Fluxos da equipe (Fase 5): chamada, encaixe, baixa e convite. Relógio fixo: qua 09/12 16:50. */

async function avancarHoras(page: Page, horas: number) {
  await page.getByRole('button', { name: 'Abrir barra de desenvolvimento' }).click();
  for (let i = 0; i < horas; i++) await page.getByRole('button', { name: '+1 h' }).click();
  await page
    .getByRole('region', { name: 'Barra de desenvolvimento' })
    .getByRole('button', { name: 'Fechar' })
    .click();
}

test.describe('equipe', () => {
  test('fluxo 7 · chamada do coach na academia de chamada (Forja)', async ({ page }) => {
    await page.goto(url.forja('/sign-in'));
    await entrarComo(page, 'fb-vitor');
    await page.goto(url.forja('/coach'));
    await expect(page.getByRole('heading', { name: 'HOJE' })).toBeVisible();

    // Antes da aula a chamada não abre.
    await page.getByRole('link', { name: /^18:30, Barbell/ }).click();
    await expect(page).toHaveURL(/\/coach\/classes\/[^/]+$/);
    await expect(page.getByText('A chamada abre às 18:30, quando a aula começa.')).toBeVisible();

    // Aula em andamento: a chamada abre. Marca todos, desmarca quem faltou e fecha.
    await avancarHoras(page, 2);
    await page.getByRole('link', { name: 'FAZER A CHAMADA' }).click();
    await expect(page).toHaveURL(/\/attendance$/);
    await page.getByRole('button', { name: 'Marcar todos' }).click();
    await page.getByLabel('Diego Santos presente').click();
    await expect(page.getByLabel('Diego Santos presente')).not.toBeChecked();
    await page.getByRole('button', { name: 'FECHAR CHAMADA · 1 FALTA' }).click();
    await expect(page.getByText('Chamada fechada.')).toBeVisible();
    await expect(page.getByText(/1 falta\./)).toBeVisible();
    await expect(page.getByLabel('Diego Santos presente')).toBeDisabled();
  });

  test('encaixe em aula lotada pede confirmação (Usina)', async ({ page }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-bia');
    await page.goto(url.usina('/coach'));
    await page.getByRole('link', { name: /^19:00, CrossFit/ }).click();
    await page.getByRole('button', { name: /ENCAIXAR ALUNO/ }).click();
    await page.getByLabel('Buscar aluno').fill('Carla');
    await page
      .getByRole('list', { name: 'Resultados' })
      .getByRole('button', { name: /Carla Souza/ })
      .click();
    await page.getByRole('button', { name: 'ENCAIXAR MESMO ASSIM' }).click();
    await expect(page.getByText('Carla S. está na aula.')).toBeVisible();
    await expect(page.getByRole('list', { name: 'Pessoas na aula' })).toContainText('Carla Souza');
  });

  test('recepção dá baixa e libera o check-in (Usina)', async ({ page }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-ju');
    await page.goto(url.usina('/front-desk'));
    await expect(page.getByRole('heading', { name: /Oi, Ju/i })).toBeVisible();
    await page
      .getByRole('region', { name: /Chegando para as/ })
      .getByRole('link', { name: 'Receber' })
      .first()
      .click();
    await expect(page).toHaveURL(/\/front-desk\/payment\?student=/);

    // Sem forma de pagamento não dá baixa.
    await page.getByRole('button', { name: /DAR BAIXA/ }).click();
    await expect(page.getByText('Escolha como o aluno pagou.')).toBeVisible();

    await page.getByRole('radio', { name: 'Dinheiro' }).click();
    await page.getByRole('button', { name: /DAR BAIXA/ }).click();
    await expect(page.getByText('Pagamento registrado.')).toBeVisible();
    await page.getByRole('button', { name: 'VER OUTRAS COBRANÇAS' }).click();
    await expect(page.getByRole('list', { name: 'Mensalidades em aberto' })).not.toContainText(
      'Caio Ribeiro',
    );
  });

  test('cadastro no balcão gera convite que abre no celular do aluno (Maré)', async ({ page }) => {
    await page.goto(url.mare('/sign-in'));
    await entrarComo(page, 'am-tati');
    await page.goto(url.mare('/front-desk/sign-up'));
    await page.getByLabel('Nome').fill('Paulo Mendes');
    await page.getByLabel('Celular').fill('21991234567');
    await page.getByRole('button', { name: 'CRIAR CONVITE' }).click();
    await expect(page.getByRole('heading', { name: /Convite/ })).toBeVisible();
    const link = (
      await page.getByLabel('Link do convite').locator('.font-mono').innerText()
    ).trim();
    expect(link).toMatch(/\/mare\/invite\/[A-Z0-9]+$/);

    // O mock guarda no navegador: o "celular do aluno" é outra aba do mesmo navegador.
    const aluno = await page.context().newPage();
    await aluno.goto(`http://${link}`);
    await expect(aluno.getByText('Paulo Mendes')).toBeVisible();
    await aluno.close();
  });
});
