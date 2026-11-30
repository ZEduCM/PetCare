import { expect, test } from '@playwright/test';

import { activePage, demo, login, openModal } from './support';

test('refuses wrong credentials with a translated message', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('E-mail', { exact: true }).fill(demo.email);
  await page.getByLabel('Senha', { exact: true }).fill('senha-errada');
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page.getByRole('alert')).toHaveText('E-mail ou senha inválidos.');
});

test('asks for email and password before calling the API', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page.getByRole('alert')).toHaveText('Informe e-mail e senha para continuar.');
});

test('logs in with the demo account, shows the dashboard and logs out', async ({ page }) => {
  await login(page, demo.email, demo.password);

  await expect(page.getByText('OLÁ, TUTOR')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pets cadastrados: 3. Ver detalhes' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Jantar da Mimi/ })).toBeVisible();

  await page.getByRole('button', { name: 'Pets cadastrados: 3. Ver detalhes' }).click();
  const modal = openModal(page);
  await expect(modal.getByText('Golden Retriever')).toBeVisible();
  await modal.getByRole('button', { name: 'Fechar janela' }).click();
  await expect(modal).toHaveCount(0);

  await page.getByRole('button', { name: 'Sair' }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByRole('heading', { name: 'Bem-vindo ao PetCare' })).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);

  await page.goto('/tabs/inicio');
  await expect(page).toHaveURL(/\/login$/);
});

test('sends visitors without a session to the login page', async ({ page }) => {
  await page.goto('/tabs/agenda');

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Bem-vindo ao PetCare' })).toBeVisible();
});

test('creates an account', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('link', { name: 'Cadastre-se' }).click();
  const register = activePage(page);
  await expect(register.getByRole('heading', { name: 'Criar conta' })).toBeVisible();

  await register.getByLabel('Nome completo').fill('Bruno Tutor');
  await register.getByLabel('E-mail', { exact: true }).fill(`bruno-${crypto.randomUUID()}@petcare.com`);
  await register.getByLabel('Senha', { exact: true }).fill('12345678');
  await register.getByLabel('Confirmar senha').fill('87654321');
  await register.getByRole('button', { name: 'Criar conta' }).click();
  await expect(register.getByRole('alert')).toHaveText('As senhas não coincidem.');

  await register.getByLabel('Confirmar senha').fill('12345678');
  await register.getByRole('button', { name: 'Criar conta' }).click();
  await expect(register.getByRole('status')).toContainText('Usuário cadastrado com sucesso!');
});

test('shows a not found page for unknown routes', async ({ page }) => {
  await page.goto('/rota-que-nao-existe');

  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
});
