import { expect, type Locator, type Page } from '@playwright/test';

export const demo = { email: 'demo@petcare.com', password: 'petcare123' };

export async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail', { exact: true }).fill(email);
  await page.getByLabel('Senha', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Meu painel' })).toBeVisible();
}

/** Cria um usuário só para o teste, sem pets nem compromissos. */
export async function loginAsNewUser(page: Page): Promise<void> {
  const email = `tutor-${crypto.randomUUID()}@petcare.com`;
  const password = 'senha-segura';
  const response = await page.request.post('/api/auth/register', {
    data: { name: 'Ana Tutora', email, password },
  });
  expect(response.ok()).toBe(true);
  await login(page, email, password);
}

/**
 * Action sheet aberto no momento. Os fechados continuam no DOM com a classe
 * overlay-hidden (como a janela "Foto do pet" do cadastro).
 */
export function openActionSheet(page: Page): Locator {
  return page.locator('ion-action-sheet:not(.overlay-hidden)');
}

/** Escolhe uma opção num IonSelect com interface action-sheet. */
export async function choose(page: Page, label: string, option: string | RegExp): Promise<void> {
  await page.locator('ion-select').filter({ hasText: label }).click();
  await openActionSheet(page).getByRole('radio', { name: option }).click();
  await expect(openActionSheet(page)).toBeHidden();
}

/** Página visível no momento (o Ionic mantém as anteriores escondidas no DOM). */
export function activePage(page: Page): Locator {
  return page.locator('.ion-page:not(.ion-page-hidden):not(ion-tabs)').last();
}

/** Janela (IonModal) aberta no momento. */
export function openModal(page: Page): Locator {
  return page.locator('ion-modal.show-modal');
}

/** Cadastra um pet pela tela (gato SRD de 3 anos). */
export async function addPet(page: Page, name: string): Promise<void> {
  await page.getByRole('tab', { name: 'Pets' }).click();
  await page.getByRole('button', { name: 'Cadastrar pet' }).last().click();

  const modal = openModal(page);
  await modal.getByLabel('Nome *').fill(name);
  await choose(page, 'Tipo', 'Gato');
  await modal.getByLabel('Raça *').fill('SRD');
  await modal.getByLabel('Idade *').fill('3');
  await modal.getByLabel('Peso (kg) *').fill('4,2');
  await modal.getByLabel('Próxima vacina').fill('2026-12-15');
  await modal.getByLabel('Observações').fill('Adora sachê.');
  await modal.getByRole('button', { name: 'Salvar pet' }).click();
  await expect(modal).toHaveCount(0);
}

/** PNG de 1×1 pixel, para escolher como foto no seletor de arquivo. */
export const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

/**
 * Campo do formulário pelo rótulo, sem a cópia temporária (`cloned-input`) que
 * o Ionic cria enquanto rola a tela até o campo focado (scroll assist).
 */
export function field(scope: Locator, label: string): Locator {
  return scope.getByLabel(label, { exact: true }).and(scope.locator('input:not(.cloned-input)'));
}
