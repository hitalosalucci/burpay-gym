import { test } from '@playwright/test';
import { corPrincipal, entrarComo, expect, url } from './apoio';

/** Box Prata: marca própria na abertura, entrada, transição e painel (ADR 0023). */
test.describe('box prata', () => {
  test('cada academia chega com a sua cor no primeiro HTML', async ({ page }) => {
    const html = await (await page.request.get(url.boxprata('/sign-in'))).text();
    expect(html).toMatch(/--accent:\s*#E01B24/i);
    await page.goto(url.boxprata('/sign-in'));
    expect((await corPrincipal(page)).toUpperCase()).toBe('#E01B24');
    await page.goto(url.mare('/sign-in'));
    expect((await corPrincipal(page)).toUpperCase()).not.toBe('#E01B24');
  });

  test('entrada da marca: logo, frase e os dois caminhos, sem animação com movimento reduzido', async ({
    page,
  }) => {
    await page.goto(url.boxprata('/welcome'));
    await expect(page.getByRole('heading', { name: 'Box Prata' })).toBeAttached();
    await expect(page.getByText('SUPERE SEUS LIMITES')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Quero treinar aqui' })).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document
              .getAnimations()
              .filter(
                (a) =>
                  a.playState === 'running' &&
                  a.effect instanceof KeyframeEffect &&
                  a.effect.target instanceof Element &&
                  a.effect.target.closest('.marca-palco'),
              ).length,
        ),
      )
      .toBe(0);
    await page.getByRole('link', { name: 'ENTRAR' }).click();
    await expect(page).toHaveURL(url.boxprata('/sign-in'));
  });

  test('a abertura sai sozinha e o início mostra a logo horizontal', async ({ page }) => {
    await page.goto(url.boxprata('/sign-in'));
    await entrarComo(page, 'bp-marina');
    await page.evaluate(() => sessionStorage.clear());
    await page.goto(url.boxprata('/'));
    await expect(page.locator('[data-abertura]')).toHaveCount(0, { timeout: 3_500 });
    await expect(page.getByRole('img', { name: 'Box Prata' })).toBeVisible();
    await expect(page.getByText(/, Marina$/)).toBeVisible();
  });

  test('o check-in mostra a comemoração da marca e um toque segue', async ({ page }) => {
    await page.goto(url.boxprata('/sign-in'));
    await entrarComo(page, 'bp-marina');
    await page.goto(url.boxprata('/schedule'));
    await page.getByRole('button', { name: /^18:00,/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'FAZER CHECK-IN' }).click();
    const comemoracao = page.getByRole('button', { name: /^CHECK-IN FEITO.*Coach Yasmin/ });
    await expect(comemoracao).toBeVisible();
    await comemoracao.click();
    await expect(comemoracao).toHaveCount(0);
  });

  test('a dona vê as opções da marca no painel e salva', async ({ page }) => {
    await page.goto(url.boxprata('/sign-in'));
    await entrarComo(page, 'bp-yasmin');
    await page.goto(url.boxprata('/dashboard/brand'));
    await expect(page.getByRole('radio', { name: 'Bater asas' })).toBeEnabled();
    await expect(page.getByText('Camadas das asas · configurada')).toBeVisible();
    await page.getByRole('radio', { name: 'Acender' }).click();
    await page.getByRole('button', { name: /PUBLICAR/ }).click();
    await expect(page.getByText('Marca publicada')).toBeVisible();
  });

  test('sem camadas, a Usina não oferece as opções da fênix', async ({ page }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-marcos');
    await page.goto(url.usina('/dashboard/brand'));
    await expect(page.getByRole('radio', { name: 'Bater asas' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Logo oficial' })).toHaveCount(0);
    await expect(page.getByText('Camadas das asas · não configurada')).toBeVisible();
  });
});
