import { expect, test, type Page } from '@playwright/test';

import { activePage, addPet, loginAsNewUser, openActionSheet, openModal, PNG_1X1 } from './support';

/** Escolhe uma opção na janela "Foto do pet". */
async function chooseSheetOption(page: Page, option: string): Promise<void> {
  await openActionSheet(page).getByRole('button', { name: option }).click();
}

/** Escolhe "Escolher da galeria" e entrega a imagem ao seletor de arquivo. */
async function pickFromGallery(page: Page, name: string): Promise<void> {
  const chooser = page.waitForEvent('filechooser');
  await chooseSheetOption(page, 'Escolher da galeria');
  await (await chooser).setFiles({ name, mimeType: 'image/png', buffer: PNG_1X1 });
}

/** Abre o cadastro, escreve o nome e escolhe uma foto da galeria. */
async function startPetWithPhoto(page: Page, name: string): Promise<void> {
  await page.getByRole('tab', { name: 'Pets' }).click();
  await page.getByRole('button', { name: 'Cadastrar pet' }).last().click();

  const modal = openModal(page);
  await modal.getByLabel('Nome *').fill(name);
  await modal.getByRole('button', { name: 'Adicionar foto' }).click();
  await pickFromGallery(page, `${name}.png`);
  await expect(modal.getByRole('img', { name: `Foto de ${name}` })).toBeVisible();
  await expect(modal.getByRole('button', { name: 'Trocar foto' })).toBeVisible();
}

/** Preenche o resto do cadastro e salva. */
async function finishPet(page: Page): Promise<void> {
  const modal = openModal(page);
  await modal.getByLabel('Raça *').fill('SRD');
  await modal.getByLabel('Idade *').fill('2');
  await modal.getByLabel('Peso (kg) *').fill('8');
  await modal.getByRole('button', { name: 'Salvar pet' }).click();
  await expect(modal).toHaveCount(0);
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

test('registers a pet with a photo', async ({ page }) => {
  await startPetWithPhoto(page, 'Bidu');
  await finishPet(page);

  await expect(activePage(page).getByRole('img', { name: 'Foto de Bidu' })).toBeVisible();
});

test('keeps the pet when the photo upload fails', async ({ page }) => {
  await page.route('**/api/pets/photo**', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Could not complete the operation.' }),
    }),
  );

  await startPetWithPhoto(page, 'Rex');
  await finishPet(page);

  await expect(
    page.getByText(
      'Pet cadastrado, mas a foto não foi enviada. Tente de novo no perfil. Motivo: Não foi possível concluir a operação.',
    ),
  ).toBeVisible();
  await expect(activePage(page).getByRole('link', { name: /Rex/ })).toBeVisible();
  await expect(activePage(page).getByRole('img', { name: 'Foto de Rex' })).toHaveCount(0);
});
