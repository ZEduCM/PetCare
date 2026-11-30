import { expect, test, type Page } from '@playwright/test';

import { activePage, addPet, loginAsNewUser, PNG_1X1 } from './support';

/** Escolhe uma opção na janela "Foto do pet". */
async function chooseSheetOption(page: Page, option: string): Promise<void> {
  await page.locator('ion-action-sheet').getByRole('button', { name: option }).click();
}

/** Escolhe "Escolher da galeria" e entrega a imagem ao seletor de arquivo. */
async function pickFromGallery(page: Page, name: string): Promise<void> {
  const chooser = page.waitForEvent('filechooser');
  await chooseSheetOption(page, 'Escolher da galeria');
  await (await chooser).setFiles({ name, mimeType: 'image/png', buffer: PNG_1X1 });
}

test.beforeEach(async ({ page }) => {
  await loginAsNewUser(page);
});

test('adds and removes a photo from the pet profile', async ({ page }) => {
  await addPet(page, 'Luna');
  await page.route('**/api/pets/photo**', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });

  await page.getByRole('link', { name: /Luna/ }).click();
  const profile = activePage(page);
  const avatar = profile.getByRole('button', { name: 'Alterar foto de Luna' });

  await avatar.click();
  await pickFromGallery(page, 'luna.png');
  await expect(avatar).toBeDisabled();

  const photo = profile.getByRole('img', { name: 'Foto de Luna' });
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  await expect(avatar).toBeEnabled();

  await profile.getByRole('button', { name: 'Voltar' }).click();
  await expect(activePage(page).getByRole('img', { name: 'Foto de Luna' })).toBeVisible();

  await page.getByRole('link', { name: /Luna/ }).click();
  await activePage(page).getByRole('button', { name: 'Alterar foto de Luna' }).click();
  await chooseSheetOption(page, 'Remover foto');
  await expect(activePage(page).getByRole('img', { name: 'Foto de Luna' })).toHaveCount(0);
  await expect(activePage(page).getByText('🐱')).toBeVisible();
});
