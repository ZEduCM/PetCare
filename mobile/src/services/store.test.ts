import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import type * as ApiModule from './api';
import { api } from './api';
import { getState, refresh, resetStore } from './store';

vi.mock('./api', async (importOriginal) => {
  const actual = await importOriginal<typeof ApiModule>();
  return { ...actual, api: { ...actual.api, getPets: vi.fn(), getAppointments: vi.fn() } };
});

const mocked = vi.mocked(api);

beforeEach(() => {
  resetStore();
  mocked.getAppointments.mockResolvedValue([]);
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('refresh', () => {
  test('a first load is not a retry', async () => {
    mocked.getPets.mockResolvedValue([]);

    const loading = refresh();
    expect(getState().retrying).toBe(false);
    await loading;
  });

  test('marks a refresh after an error as retrying for at least 700 ms', async () => {
    vi.useFakeTimers();
    mocked.getPets.mockRejectedValueOnce(new Error('Sem conexão.')).mockResolvedValue([]);
    await refresh();
    expect(getState().error).toBe('Sem conexão.');

    const retry = refresh();
    expect(getState()).toMatchObject({ retrying: true, error: '' });

    await vi.advanceTimersByTimeAsync(600);
    expect(getState().retrying).toBe(true);

    await vi.advanceTimersByTimeAsync(100);
    await retry;
    expect(getState()).toMatchObject({ retrying: false, loaded: true, error: '' });
  });

  test('shows the error again when the retry fails', async () => {
    vi.useFakeTimers();
    mocked.getPets.mockRejectedValue(new Error('Sem conexão.'));
    await refresh();

    const retry = refresh();
    await vi.advanceTimersByTimeAsync(700);
    await retry;
    expect(getState()).toMatchObject({ retrying: false, error: 'Sem conexão.' });
  });
});
