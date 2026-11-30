import { expect, test, type Page } from '@playwright/test';

import { activePage, choose, loginAsNewUser, openModal } from './support';

async function addPet(page: Page, name: string): Promise<void> {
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

/** Toca num filtro da agenda (o toque é tratado pelo ion-segment-button). */
async function filter(page: Page, name: string): Promise<void> {
  await page.locator('ion-segment-button', { hasText: name }).click();
  await expect(page.getByRole('tab', { name, selected: true })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await loginAsNewUser(page);
});

test('registers a pet and opens its profile', async ({ page }) => {
  await page.getByRole('tab', { name: 'Pets' }).click();
  await expect(page.getByText('Você ainda não cadastrou nenhum pet.')).toBeVisible();

  await page.getByRole('button', { name: 'Cadastrar pet' }).last().click();
  await openModal(page).getByRole('button', { name: 'Salvar pet' }).click();
  await expect(openModal(page).getByText('Informe o nome do pet.')).toBeVisible();
  await openModal(page).getByRole('button', { name: 'Fechar janela' }).click();

  await addPet(page, 'Luna');
  await page.getByRole('link', { name: /Luna/ }).click();

  const profile = activePage(page);
  await expect(profile.getByRole('heading', { name: 'Luna', level: 1 })).toBeVisible();
  await expect(profile.getByText('3 anos')).toBeVisible();
  await expect(profile.getByText('4,2 kg')).toBeVisible();
  await expect(profile.getByText('15/12/2026')).toBeVisible();
  await expect(profile.getByText('Adora sachê.')).toBeVisible();
});

test('creates, completes, edits and deletes an appointment', async ({ page }) => {
  await addPet(page, 'Luna');

  await page.getByRole('tab', { name: 'Agenda' }).click();
  await page.getByRole('link', { name: 'Novo compromisso' }).click();

  let form = activePage(page);
  await form.getByRole('button', { name: 'Salvar compromisso' }).click();
  await expect(form.getByText('Informe o nome do compromisso.')).toBeVisible();
  await expect(form.getByText('Selecione um pet.')).toBeVisible();

  await form.getByLabel('Nome do compromisso *').fill('Vacina da Luna');
  await choose(page, 'Pet', /Luna/);
  await choose(page, 'Categoria', 'Saúde');
  await form.getByLabel('Data *').fill('2026-12-10');
  await form.getByLabel('Horário *').fill('09:30');
  await form.getByLabel('Observações').fill('Levar a carteirinha.');
  await form.getByRole('button', { name: 'Salvar compromisso' }).click();

  const item = page.getByRole('button', { name: /Vacina da Luna/ });
  await expect(item).toBeVisible();

  await filter(page, 'Higiene');
  await expect(page.getByText('Nenhum compromisso encontrado para este filtro.')).toBeVisible();
  await filter(page, 'Saúde');
  await expect(item).toBeVisible();

  await item.click();
  const details = openModal(page);
  await expect(details.getByText('Levar a carteirinha.')).toBeVisible();
  await details.getByRole('button', { name: 'Marcar como concluído' }).click();
  await expect(details.getByText('Concluído', { exact: true })).toBeVisible();

  await details.getByRole('button', { name: 'Editar' }).click();
  await expect(page.getByRole('heading', { name: 'Editar compromisso' })).toBeVisible();
  form = activePage(page);
  await form.getByLabel('Nome do compromisso *').fill('Vacina anual da Luna');
  await form.getByRole('button', { name: 'Salvar alterações' }).click();

  const updated = page.getByRole('button', { name: /Vacina anual da Luna.*concluído/ });
  await expect(updated).toBeVisible();

  await updated.click();
  await openModal(page).getByRole('button', { name: 'Excluir' }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Excluir' }).click();
  await expect(page.getByText('Nenhum compromisso encontrado para este filtro.')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Compromissos' })).toBeVisible();
  await expect(page.getByText('Vacina anual da Luna')).toHaveCount(0);
});
