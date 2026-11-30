import { afterEach, expect, test, vi } from 'vitest';

import { api } from './api';

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true },
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

test('explains the missing API address in the native app', async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);

  await expect(api.getPets()).rejects.toMatchObject({
    message: 'O app não sabe o endereço do PetCare. Defina VITE_API_URL e gere o app de novo.',
  });
  expect(fetchMock).not.toHaveBeenCalled();
});
