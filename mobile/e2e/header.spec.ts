import { expect, test, type Locator, type Page } from '@playwright/test';

import { activePage, addPet, loginAsNewUser } from './support';

/** Cabeçalho da tela visível no momento. */
function header(page: Page): Locator {
  return activePage(page).locator('ion-header');
}

async function expectPetCareHeader(page: Page, { back = false } = {}): Promise<void> {
  const bar = header(page);
  await expect(bar.getByText('PetCare', { exact: true })).toBeVisible();
  await expect(bar.getByRole('button', { name: 'Sair' })).toBeVisible();
  if (back) await expect(bar.getByRole('button', { name: 'Voltar' })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await loginAsNewUser(page);
});

test('every screen shows the PetCare header with the logout button', async ({ page }) => {
  await expectPetCareHeader(page);

  await addPet(page, 'Luna');
  await expectPetCareHeader(page);

  await activePage(page).getByRole('link', { name: /Luna/ }).click();
  await expect(activePage(page).getByRole('heading', { name: 'Luna', level: 1 })).toBeVisible();
  await expectPetCareHeader(page, { back: true });

  await page.getByRole('tab', { name: 'Agenda' }).click();
  await expect(activePage(page).getByRole('heading', { name: 'Compromissos' })).toBeVisible();
  await expectPetCareHeader(page);

  await activePage(page).getByRole('link', { name: 'Novo compromisso' }).click();
  await expect(activePage(page).getByRole('heading', { name: 'Novo compromisso' })).toBeVisible();
  await expectPetCareHeader(page, { back: true });
});

test('logs out from another tab after confirming', async ({ page }) => {
  await page.getByRole('tab', { name: 'Agenda' }).click();
  await expect(activePage(page).getByRole('heading', { name: 'Compromissos' })).toBeVisible();

  await header(page).getByRole('button', { name: 'Sair' }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByRole('heading', { name: 'Bem-vindo ao PetCare' })).toBeVisible();
});
