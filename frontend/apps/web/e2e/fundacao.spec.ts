import { test } from '@playwright/test';
import { corPrincipal, entrarComo, expect, url } from './apoio';

/** Fluxo principal da Fundação: endereço, marca, sessão e permissão por academia (ADR 0004, 0006, 0014). */
test.describe('fundação', () => {
  test('Usina em subdomínio abre escura e lima; sem sessão vai para boas-vindas', async ({
    page,
  }) => {
    await page.goto(url.usina('/'));
    await expect(page).toHaveURL(url.usina('/welcome'));
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'escuro');
    expect(await corPrincipal(page)).toBe('#C8F03C');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/USINA/i);
    // A abertura segue sozinha para o login.
    await expect(page).toHaveURL(url.usina('/sign-in'));
  });

  test('Maré em caminho abre clara, laranja e arredondada', async ({ page }) => {
    await page.goto(url.mare());
    await expect(page).toHaveURL(/\/mare\/(welcome|sign-in)$/);
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'claro');
    await expect(html).toHaveAttribute('data-corners', 'arredondados');
    expect(await corPrincipal(page)).toBe('#FF6A13');
  });

  test('endereço no modo errado redireciona para o canônico', async ({ page }) => {
    await page.goto(url.plataforma('/usinabox/sign-in'));
    await expect(page).toHaveURL(url.usina('/sign-in'));
    await page.goto(`http://mare.${new URL(url.plataforma()).host}/sign-in`);
    await expect(page).toHaveURL(url.mare('/sign-in'));
    await page.goto(url.plataforma('/c/FORJA'));
    await expect(page).toHaveURL(/forja\..*\/(welcome|sign-in)$/);
  });

  test('cada perfil abre o próprio shell e a permissão fecha o que não é dele', async ({
    page,
  }) => {
    await page.goto(url.usina('/sign-in'));
    await entrarComo(page, 'us-rafa');
    await expect(page).toHaveURL(url.usina('/'));
    await expect(page.getByRole('heading', { name: /Boa (tarde|noite|dia), Rafa/ })).toBeVisible();

    await page.goto(url.usina('/dashboard'));
    await expect(page.getByText('Só o dono da Usina libera esta área.')).toBeVisible();

    await entrarComo(page, 'us-marcos');
    await expect(page).toHaveURL(url.usina('/dashboard'));
    await expect(page.getByRole('link', { name: 'Financeiro' }).first()).toBeVisible();
    await expect(page.getByText('Só o dono da Usina libera esta área.')).toHaveCount(0);
  });

  test('a sessão é da academia: conta da Maré não abre a Usina', async ({ page }) => {
    await page.goto(url.mare('/sign-in'));
    await entrarComo(page, 'am-rafa');
    await expect(page).toHaveURL(url.mare());
    await page.goto(url.usina('/schedule'));
    await expect(page).toHaveURL(url.usina('/sign-in?next=%2Fschedule'));
  });

  test('busca do box e super-admin usam a marca da plataforma', async ({ page }) => {
    await page.goto(url.plataforma('/'));
    await expect(page.locator('html')).toHaveAttribute('data-plataforma', '');
    expect(await corPrincipal(page)).toBe('#3D5AFE');
    await page.goto(url.plataforma('/naoexiste'));
    await expect(page.getByText('Não achamos “naoexiste”.')).toBeVisible();

    await page.goto(url.admin('/'));
    await expect(page).toHaveURL(url.admin('/sign-in'));
    await entrarComo(page, 'pl-lia');
    await expect(page).toHaveURL(url.admin('/'));
    await expect(page.getByRole('heading', { name: /^academias$/i })).toBeVisible();
    expect(await corPrincipal(page)).toBe('#3D5AFE');
  });
});
