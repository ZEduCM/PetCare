import { afterEach, describe, expect, test, vi } from 'vitest';

import { api, ApiError, onUnauthorized } from './api';
import { translate } from './translate';

function respond(status: number, body?: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  onUnauthorized(() => undefined);
});

describe('translate', () => {
  test('translates known API messages to Portuguese', () => {
    expect(translate('Invalid email or password.')).toBe('E-mail ou senha inválidos.');
  });

  test('keeps unknown messages as they are', () => {
    expect(translate('Something else')).toBe('Something else');
  });
});

describe('api', () => {
  test('sends JSON with the session cookie', async () => {
    const fetchMock = respond(201, { id: 'p1', name: 'Thor' });

    await api.createPet({
      name: 'Thor',
      type: 'Cachorro',
      breed: 'SRD',
      age: '4',
      weight: '12',
      icon: '🐾',
      description: '',
    });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/pets');
    expect(options).toMatchObject({ method: 'POST', credentials: 'include' });
    expect(options.headers).toMatchObject({ 'Content-Type': 'application/json' });
  });

  test('turns API errors into translated messages', async () => {
    respond(401, { message: 'Invalid email or password.' });

    await expect(api.login('a@b.com', 'wrong')).rejects.toEqual(new ApiError('E-mail ou senha inválidos.', 401));
  });

  test('explains network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(api.getPets()).rejects.toMatchObject({
      message: 'Não foi possível conectar. Verifique sua internet e tente de novo.',
      status: 0,
    });
  });

  test('returns null for empty responses', async () => {
    respond(204);

    await expect(api.deleteAppointment('a1')).resolves.toBeNull();
  });

  test('ends the session when a protected route answers 401', async () => {
    const handler = vi.fn();
    onUnauthorized(handler);
    respond(401, { message: 'Please log in to continue.' });

    await expect(api.getAppointments()).rejects.toBeInstanceOf(ApiError);
    expect(handler).toHaveBeenCalledOnce();
  });

  test('does not end the session when the login is refused', async () => {
    const handler = vi.fn();
    onUnauthorized(handler);
    respond(401, { message: 'Invalid email or password.' });

    await expect(api.login('a@b.com', 'wrong')).rejects.toBeInstanceOf(ApiError);
    expect(handler).not.toHaveBeenCalled();
  });
});
