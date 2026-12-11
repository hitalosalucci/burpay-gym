import { test, type Page } from '@playwright/test';
import { entrarComo, expect, url } from './apoio';

/** Fluxos do aluno da Fase 3 (ADR 0015, fluxos 1 a 5, 9 e 10). Relógio fixo: qua 09/12 16:50. */

async function abrirAula(page: Page, hora: string) {
  await page.getByRole('button', { name: new RegExp(`^${hora},`) }).click();
  return page.getByRole('dialog');
}

test.describe('aluno', () => {
  test('1 · entra por código no subdomínio (Usina) e no caminho (Maré)', async ({ page }) => {
    for (const [inicio, celular, fim] of [
      [url.usina('/sign-in'), '11987654321', url.usina('/')],
      [url.mare('/sign-in'), '11987654321', url.mare()],
    ] as const) {
      await page.goto(inicio);
      await page.getByRole('textbox', { name: 'Celular ou e-mail' }).fill(celular);
      await page.getByRole('button', { name: 'RECEBER CÓDIGO' }).click();
      await expect(page.getByRole('heading', { name: /DIGITE O\s*CÓDIGO/ })).toBeVisible();
      await page.keyboard.type('123456');
      await expect(page).toHaveURL(fim);
      await expect(page.getByRole('heading', { name: /Rafa/ })).toBeVisible();
    }
  });

  test('2 · agenda: escolhe o dia, faz check-in, cancela e desfaz', async ({ page }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-rafa');
    await page.goto(url.usina('/schedule'));
    await page.getByRole('button', { name: /^SEX 11/ }).click();
    await expect(page).toHaveURL(/day=2026-12-11/);
    await page.getByRole('button', { name: /^HOJE 9/ }).click();

    const folha = await abrirAula(page, '18:00');
    await folha.getByRole('button', { name: 'FAZER CHECK-IN' }).click();
    await expect(folha.getByText('CHECK-IN FEITO', { exact: true }).first()).toBeVisible();

    await folha.getByRole('button', { name: 'Cancelar check-in' }).click();
    await expect(page.getByText('Check-in das 18:00 cancelado.')).toBeVisible();
    await page.getByRole('button', { name: 'Desfazer' }).click();
    await expect(page.getByRole('button', { name: /^18:00, .*check-in feito/ })).toBeVisible();
  });

  test('3 · aula lotada: entra na fila e sai', async ({ page }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-rafa');
    await page.goto(url.usina('/schedule'));
    const folha = await abrirAula(page, '19:00');
    await folha.getByRole('button', { name: 'ENTRAR NA FILA' }).click();
    await expect(folha.getByText(/Você é o \d+º da fila/)).toBeVisible();
    await folha.getByRole('button', { name: 'Sair da fila' }).click();
    await expect(folha.getByRole('button', { name: 'ENTRAR NA FILA' })).toBeVisible();
  });

  test('4 · check-in que ainda não abriu: me avise quando abrir', async ({ page }) => {
    await page.goto(url.mare('/sign-in'));
    await entrarComo(page, 'am-rafa');
    await page.goto(url.mare('/schedule'));
    const folha = await abrirAula(page, '19:30');
    await expect(folha.getByText(/O check-in desta aula abre hoje às 17:30/)).toBeVisible();
    await folha.getByRole('button', { name: 'Me avise quando abrir' }).click();
    await expect(
      folha.getByRole('button', { name: 'Vamos te avisar quando abrir' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('5 · plano no limite: aula avulsa paga no Pix', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-gabi');
    await page.goto(url.usina('/schedule'));
    const folha = await abrirAula(page, '18:00');
    await folha.getByRole('button', { name: 'FAZER CHECK-IN' }).click();
    await expect(page).toHaveURL(/\/classes\/.+\/limit$/);
    await expect(page.getByRole('heading', { name: /SEMANA JÁ FORAM/i })).toBeVisible();
    await page.getByRole('button', { name: /NO PIX/ }).click();
    await expect(page.getByRole('img', { name: /QR Code do Pix/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /PAGO\. TE VEJO/i })).toBeVisible({
      timeout: 20_000,
    });
  });

  test('9 · check-in sem internet vai quando a conexão volta', async ({ page, context }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-rafa');
    await page.goto(url.usina('/schedule'));
    await expect(page.getByRole('button', { name: /^18:00,/ })).toBeVisible();

    await context.setOffline(true);
    await expect(page.getByText(/Sem internet\. Agenda salva às/)).toBeVisible();
    const folha = await abrirAula(page, '18:00');
    await folha.getByRole('button', { name: 'FAZER CHECK-IN' }).click();
    await expect(folha.getByText('CHECK-IN GUARDADO', { exact: true }).first()).toBeVisible();

    await context.setOffline(false);
    await expect(folha.getByText('CHECK-IN FEITO', { exact: true }).first()).toBeVisible();
    await expect(folha.getByRole('button', { name: 'Cancelar check-in' })).toBeVisible();
  });

  test('10 · cada academia tem o próprio manifest', async ({ request }) => {
    const usina = await (await request.get(url.usina('/manifest.webmanifest'))).json();
    const mare = await (await request.get(url.mare('/manifest.webmanifest'))).json();
    expect(usina).toMatchObject({
      name: 'Usina Box',
      short_name: 'Usina',
      start_url: '/',
      scope: '/',
    });
    expect(mare).toMatchObject({ name: 'Academia Maré', start_url: '/mare', scope: '/mare' });
    expect(usina.theme_color).not.toBe(mare.theme_color);
    const icone = await request.get(url.usina(usina.icons[0].src));
    expect(icone.headers()['content-type']).toBe('image/png');
  });
});
