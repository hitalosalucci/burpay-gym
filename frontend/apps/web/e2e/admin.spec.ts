import { test } from '@playwright/test';
import { entrarComo, expect, url } from './apoio';

/** Super-admin (Fase 7): nova academia, situação e endereço, cobrança e suporte. */

test.describe('super-admin', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(url.admin('/entrar'));
    await entrarComo(page, 'pl-lia');
  });

  test('cadastra uma academia em 5 etapas e ela entra em implantação', async ({ page }) => {
    await page.goto(url.admin('/academias/nova'));
    await page.getByLabel('Razão social').fill('Ferro e Fogo Treinamento LTDA');
    await page.getByLabel('CNPJ').fill('11222333000180');
    await page.getByLabel('Nome no app').fill('Ferro e Fogo');
    await page.getByLabel('Dono ou responsável').fill('Ana Prado');
    await page.getByLabel('E-mail do dono').fill('ana@ferroefogo.com.br');
    await page.getByRole('button', { name: 'CONTINUAR' }).click();
    await expect(page.getByText('Confira o CNPJ.')).toBeVisible();
    await page.getByLabel('CNPJ').fill('11222333000181');
    await page.getByRole('button', { name: 'CONTINUAR' }).click();

    await expect(page).toHaveURL(/etapa=2/);
    await expect(page.getByLabel('Endereço', { exact: true })).toHaveValue('ferroefogo');
    await expect(page.getByLabel('Código do box')).toHaveValue('FERRO');
    await page.getByLabel('Primeira unidade').fill('Centro');
    await page.getByLabel('Cidade').fill('Natal');
    await page.getByRole('button', { name: 'CONTINUAR' }).click();
    // FERRO já é da Ferro Velho Box.
    await expect(page.getByText('Esse código já está em uso.')).toBeVisible();
    await page.getByLabel('Código do box').fill('FOGO');
    await page.getByRole('button', { name: 'CONTINUAR' }).click();
    await page.getByRole('button', { name: 'CONTINUAR' }).click();
    await page.getByRole('button', { name: 'CONTINUAR' }).click();
    await expect(page).toHaveURL(/etapa=5/);
    await page.getByRole('button', { name: 'MANDAR CONVITE' }).click();
    await expect(page.getByRole('heading', { name: /convite enviado/i })).toBeVisible();

    await page.getByRole('link', { name: 'VER NA LISTA' }).click();
    const detalhe = page.getByRole('dialog');
    await expect(detalhe.getByText('Em implantação')).toBeVisible();
    await expect(detalhe.getByText('FOGO', { exact: true })).toBeVisible();
  });

  test('suspende uma academia e troca o endereço com aviso de reinstalação', async ({ page }) => {
    await page.goto(url.admin('/?academia=kettle-9'));
    const detalhe = page.getByRole('dialog');
    await detalhe.getByRole('button', { name: 'Usar caminho no domínio da Burpay' }).click();
    await expect(detalhe.getByText(/precisar instalar de novo/)).toBeVisible();
    await detalhe.getByRole('button', { name: 'TROCAR ENDEREÇO' }).click();
    await expect(page.getByText('Endereço trocado.')).toBeVisible();
    await detalhe.getByRole('button', { name: 'Suspender academia' }).click();
    await detalhe.getByRole('button', { name: 'SUSPENDER' }).click();
    await expect(detalhe.getByRole('button', { name: 'REATIVAR ACADEMIA' })).toBeVisible();
  });

  test('cobra a fatura atrasada e pede acesso assistido', async ({ page }) => {
    await page.goto(url.admin('/cobranca?filtro=atrasada'));
    await page.getByRole('button', { name: 'Cobrar' }).click();
    await expect(page.getByText('Cobrança reenviada para Kettle 9.')).toBeVisible();

    await page.goto(url.admin('/saude'));
    await page.getByRole('button', { name: 'Pedir acesso' }).first().click();
    await expect(page.getByText(/esperando o dono/)).toBeVisible();
  });
});

test('super-admin entra por e-mail e código', async ({ page }) => {
  await page.goto(url.admin('/'));
  await expect(page).toHaveURL(url.admin('/entrar'));
  await page.getByLabel('E-mail').fill('lia@burpay.app');
  await page.getByRole('button', { name: 'RECEBER CÓDIGO' }).click();
  await page.getByLabel('Código').first().waitFor();
  await page.keyboard.type('123456');
  await expect(page.getByRole('heading', { name: /^academias$/i })).toBeVisible();
});
