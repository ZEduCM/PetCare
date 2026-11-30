import { afterEach, expect, test, vi } from 'vitest';

import { api } from './api';

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test('explains the missing API address in the native app', async () => {
  vi.stubEnv('DEV', false);
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);

  await expect(api.getPets()).rejects.toMatchObject({
    message: 'O app não sabe o endereço do PetCare. Defina VITE_API_URL e gere o app de novo.',
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

test('uses the Vite proxy when the native app runs with live reload', async () => {
  // No live reload, o app carrega o código do servidor do Vite (DEV), que
  // encaminha /api para o PetCare, como no navegador.
  vi.stubEnv('DEV', true);
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }));
  vi.stubGlobal('fetch', fetchMock);

  await expect(api.getPets()).resolves.toEqual([]);
  expect(fetchMock.mock.calls[0][0]).toBe('/api/pets');
});
