import { test, type Page } from '@playwright/test';
import { entrarComo, expect, url } from './apoio';

/** Fluxos do aluno da Fase 4: treino, plano, avisos e eventos. Relógio fixo: qua 09/12 16:50. */

async function avancarHoras(page: Page, horas: number) {
  await page.getByRole('button', { name: 'Abrir barra de desenvolvimento' }).click();
  for (let i = 0; i < horas; i++) await page.getByRole('button', { name: '+1 h' }).click();
  await page
    .getByRole('region', { name: 'Barra de desenvolvimento' })
    .getByRole('button', { name: 'Fechar' })
    .click();
}

test.describe('aluno · fase 4', () => {
  test('resultado do WOD depois da aula, com a turma', async ({ page }) => {
    await page.goto(url.usina('/entrar'));
    await entrarComo(page, 'us-carla');
    // Fora do início: lá o aviso que pede leitura abre por cima de tudo.
    await page.goto(url.usina('/treino'));
    await avancarHoras(page, 2);
    await page.getByRole('link', { name: 'REGISTRAR MEU RESULTADO' }).click();
    await expect(page).toHaveURL(/\/treino\/resultado\//);
    await page.getByRole('textbox', { name: 'Tempo' }).fill('742');
    await expect(page.getByRole('textbox', { name: 'Tempo' })).toHaveValue('7:42');
    await page.getByRole('button', { name: 'SALVAR RESULTADO' }).click();
    await expect(page.getByText(/RECORDE PESSOAL|RESULTADO SALVO/)).toBeVisible();
    await expect(page.getByText('07:42', { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Corrigir resultado' }).click();
    await expect(page.getByRole('textbox', { name: 'Tempo' })).toHaveValue('07:42');
  });

  test('mensalidade atrasada paga no Pix libera o check-in (Forja)', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto(url.forja('/entrar'));
    await entrarComo(page, 'fb-diego');
    await page.goto(url.forja('/plano'));
    await expect(page.getByText(/MENSALIDADE ATRASADA · 3 DIAS DE ATRASO/)).toBeVisible();
    await expect(page.getByRole('img', { name: /QR Code do Pix/i })).toBeVisible();
    await expect(page.getByText('Em dia', { exact: true })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/MENSALIDADE ATRASADA/)).toHaveCount(0);
  });

  test('sobe de plano pagando a diferença proporcional no Pix', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto(url.usina('/entrar'));
    await entrarComo(page, 'us-gabi');
    await page.goto(url.usina('/plano/trocar'));
    await expect(page.getByText('R$ 14,67', { exact: true })).toBeVisible();
    await page.getByRole('radio', { name: /LIVRE/i }).click();
    await expect(page).toHaveURL(/para=/);
    await page.getByRole('radio', { name: /3X POR SEMANA/i }).click();
    await page.getByRole('button', { name: /PAGAR R\$ 14,67 NO PIX/ }).click();
    await expect(page.getByRole('heading', { name: /AGORA É\s*3X POR SEMANA/i })).toBeVisible({
      timeout: 20_000,
    });
  });

  test('cancela a recorrência com motivo e reativa', async ({ page }) => {
    await page.goto(url.usina('/entrar'));
    await entrarComo(page, 'us-carla');
    await page.goto(url.usina('/plano/cancelar'));
    await page.getByRole('button', { name: 'Cancelar recorrência' }).click();
    await expect(page.getByText('Escolha um motivo para continuar.')).toBeVisible();
    await page.getByRole('button', { name: 'Horários' }).click();
    await page.getByRole('button', { name: 'Cancelar recorrência' }).click();
    await expect(page.getByRole('heading', { name: /RECORRÊNCIA\s*CANCELADA/ })).toBeVisible();
    await page.getByRole('button', { name: 'REATIVAR RECORRÊNCIA' }).click();
    await expect(page.getByText('Recorrência reativada.')).toBeVisible();
    await expect(page.getByRole('heading', { name: /CANCELAR A\s*RECORRÊNCIA\?/ })).toBeVisible();
  });

  test('aviso que pede leitura abre no início e some depois do "Li e entendi"', async ({
    page,
  }) => {
    await page.goto(url.usina('/entrar'));
    await entrarComo(page, 'us-rafa');
    await page.goto(url.usina('/'));
    const modal = page.getByRole('alertdialog');
    await expect(modal.getByRole('heading', { name: /SÁBADO MUDA DE HORÁRIO/ })).toBeVisible();
    await modal.getByRole('button', { name: 'LI E ENTENDI' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Leitura confirmada' })).toBeVisible();
    await expect(modal).toHaveCount(0);
    await page.goto(url.usina('/avisos'));
    await expect(page.getByText('Pede confirmação de leitura')).toHaveCount(0);
    await page.getByRole('button', { name: 'Evento' }).click();
    await expect(page).toHaveURL(/tipo=evento/);
    await expect(page.getByText(/Throwdown 2027/)).toBeVisible();
  });

  test('inscrição em evento pago: categoria, camiseta, Pix e ingresso', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto(url.usina('/entrar'));
    await entrarComo(page, 'us-rafa');
    await page.goto(url.usina('/eventos/ev-throwdown'));
    await page.getByRole('button', { name: 'INSCREVER E PAGAR COM PIX' }).click();
    await expect(page.getByText('Escolha a categoria.')).toBeVisible();
    await page.getByRole('radio', { name: /SCALED/i }).click();
    await page.getByRole('button', { name: 'M', exact: true }).click();
    await page.getByRole('button', { name: 'INSCREVER E PAGAR COM PIX' }).click();
    await expect(page.getByRole('img', { name: /QR Code do Pix/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /INSCRIÇÃO\s*CONFIRMADA/ })).toBeVisible({
      timeout: 20_000,
    });
    await page.getByRole('link', { name: 'VER MEUS EVENTOS' }).click();
    await expect(page).toHaveURL(/aba=minhas/);
    await expect(page.getByText('USINA THROWDOWN 2027', { exact: false })).toBeVisible();
  });

  test('ficha da academia: série feita, descanso e próximo exercício (Maré)', async ({ page }) => {
    await page.goto(url.mare('/entrar'));
    await entrarComo(page, 'am-rafa');
    await page.goto(url.mare('/treino'));
    await page.getByRole('link', { name: 'COMEÇAR TREINO' }).click();
    await page.getByRole('button', { name: /SÉRIE 1/ }).click();
    await expect(page.getByRole('button', { name: /SÉRIE 1/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('timer')).toBeVisible();
    await page.getByRole('button', { name: 'Pular' }).click();
    await page.getByRole('button', { name: /PRÓXIMO:/ }).click();
    await expect(page).toHaveURL(/exercicio=2/);
    await expect(page.getByRole('heading', { name: /REMADA BAIXA/i })).toBeVisible();
  });
});
