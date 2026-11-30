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

/** Escolhe uma opção num IonSelect com interface action-sheet. */
export async function choose(page: Page, label: string, option: string | RegExp): Promise<void> {
  await page.locator('ion-select').filter({ hasText: label }).click();
  await page.locator('ion-action-sheet').getByRole('radio', { name: option }).click();
  await expect(page.locator('ion-action-sheet')).toBeHidden();
}

/** Página visível no momento (o Ionic mantém as anteriores escondidas no DOM). */
export function activePage(page: Page): Locator {
  return page.locator('.ion-page:not(.ion-page-hidden):not(ion-tabs)').last();
}

/** Janela (IonModal) aberta no momento. */
export function openModal(page: Page): Locator {
  return page.locator('ion-modal.show-modal');
}
