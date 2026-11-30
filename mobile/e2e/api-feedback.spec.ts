import { expect, test, type Page } from '@playwright/test';

import { activePage, loginAsNewUser, openModal } from './support';

/** Cria um pet e um compromisso pela API e abre a Agenda já com eles. */
async function seedAppointment(page: Page): Promise<void> {
  const petResponse = await page.request.post('/api/pets', {
    data: { name: 'Thor', type: 'Cachorro', breed: 'SRD', age: '3', weight: '10' },
  });
  const pet = (await petResponse.json()) as { id: string };
  const response = await page.request.post('/api/appointments', {
    data: { petId: pet.id, title: 'Banho do Thor', category: 'Higiene', date: '2030-01-10', time: '10:00' },
  });
  expect(response.ok()).toBe(true);
  await page.goto('/tabs/agenda');
  await expect(page.getByRole('heading', { name: 'Compromissos' })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await loginAsNewUser(page);
  await seedAppointment(page);
});

test('shows a failed update above the details window and retries it', async ({ page }) => {
  // O primeiro PUT falha; o segundo demora meio segundo e passa.
  let attempt = 0;
  await page.route('**/api/appointments?id=*', async (route) => {
    if (route.request().method() !== 'PUT') return route.continue();
    attempt += 1;
    if (attempt === 1) {
      return route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Could not complete the operation.' }),
      });
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
    return route.continue();
  });

  await activePage(page)
    .getByRole('button', { name: /Banho do Thor/ })
    .click();
  const details = openModal(page);
  const complete = details.getByRole('button', { name: 'Marcar como concluído' });

  await complete.click();
  await expect(page.getByText('Não foi possível concluir a operação.')).toBeVisible();
  await expect(details.getByText('Pendente', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Tentar de novo' }).click();
  await expect(complete).toBeDisabled();
  await expect(page.getByText('Compromisso concluído.')).toBeVisible();
  await expect(details.getByText('Concluído', { exact: true })).toBeVisible();
});

test('shows the deletion in progress and confirms it', async ({ page }) => {
  await page.route('**/api/appointments?id=*', async (route) => {
    if (route.request().method() === 'DELETE') await new Promise((resolve) => setTimeout(resolve, 500));
    return route.continue();
  });

  await activePage(page)
    .getByRole('button', { name: /Banho do Thor/ })
    .click();
  await openModal(page).getByRole('button', { name: 'Excluir' }).click();
  await page.locator('ion-alert').getByRole('button', { name: 'Excluir' }).click();

  // Enquanto exclui, o item mostra um spinner no lugar do ícone da categoria.
  await expect(activePage(page).locator('ion-item ion-spinner')).toHaveCount(1);
  await expect(page.getByText('Compromisso excluído.')).toBeVisible();
  await expect(activePage(page).getByText('Banho do Thor')).toHaveCount(0);
});

test('recovers from a lost connection with "Tentar novamente"', async ({ page }) => {
  // A conexão cai ao recarregar a lista; depois volta.
  await page.route('**/api/appointments', (route) => route.abort('internetdisconnected'));
  await page.reload();

  const agenda = activePage(page);
  await expect(agenda.getByText('Não foi possível conectar. Verifique sua internet e tente de novo.')).toBeVisible();
  await expect(agenda.getByText('Não foi possível carregar os compromissos.')).toBeVisible();

  await page.unroute('**/api/appointments');
  await agenda.getByRole('button', { name: 'Tentar novamente' }).click();
  // Enquanto tenta de novo, o aviso vira o cartão de carregamento.
  await expect(agenda.getByRole('status').filter({ hasText: 'Tentando conectar…' })).toBeVisible();
  await expect(agenda.getByRole('button', { name: /Banho do Thor/ })).toBeVisible();
  await expect(agenda.getByText('Tentando conectar…')).toHaveCount(0);
});
