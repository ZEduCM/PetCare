import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { deleteAppointment, updateAppointment } from '../services/store';
import type { Appointment } from '../types';

import { useAppointmentActions } from './useAppointmentActions';

const presentToast = vi.fn();
const dismissToast = vi.fn(async () => undefined);
const presentAlert = vi.fn();

vi.mock('@ionic/react', () => ({
  useIonToast: () => [presentToast, dismissToast],
  useIonAlert: () => [presentAlert, vi.fn()],
}));
vi.mock('../services/store', () => ({ updateAppointment: vi.fn(), deleteAppointment: vi.fn() }));

const update = vi.mocked(updateAppointment);
const remove = vi.mocked(deleteAppointment);

const bath: Appointment = {
  id: 'a1',
  petId: 'p1',
  pet: 'Thor',
  title: 'Banho',
  category: 'Higiene',
  date: '2026-12-01',
  time: '10:00',
  notes: '',
  completed: false,
};

function deferred<T>() {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

afterEach(() => {
  vi.clearAllMocks();
});

/** Toast de erro mostrado por último, com o botão de tentar de novo. */
function lastErrorToast() {
  const options = presentToast.mock.calls.at(-1)?.[0];
  return {
    options,
    retry: options?.buttons?.find((button: { text: string }) => button.text === 'Tentar de novo'),
  };
}

describe('useAppointmentActions', () => {
  test('marks the appointment as pending while completing and confirms it', async () => {
    const saving = deferred<Appointment>();
    update.mockReturnValue(saving.promise);
    const { result } = renderHook(() => useAppointmentActions());

    let running: Promise<void> = Promise.resolve();
    act(() => {
      running = result.current.toggleComplete(bath);
    });
    expect(result.current.pendingId).toBe('a1');

    await act(async () => {
      saving.resolve({ ...bath, completed: true });
      await running;
    });
    expect(result.current.pendingId).toBeNull();
    expect(presentToast).toHaveBeenCalledWith(expect.objectContaining({ message: 'Compromisso concluído.' }));
  });

  test('confirms reopening a completed appointment', async () => {
    update.mockResolvedValue(bath);
    const { result } = renderHook(() => useAppointmentActions());

    await act(() => result.current.toggleComplete({ ...bath, completed: true }));

    expect(update).toHaveBeenCalledWith('a1', { completed: false });
    expect(presentToast).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Compromisso marcado como pendente.' }),
    );
  });

  test('shows a failure above every window, with a retry button', async () => {
    update.mockRejectedValueOnce(new Error('Não foi possível conectar.')).mockResolvedValueOnce(bath);
    const { result } = renderHook(() => useAppointmentActions());

    await act(() => result.current.toggleComplete(bath));

    const { options, retry } = lastErrorToast();
    expect(options).toMatchObject({ message: 'Não foi possível conectar.', color: 'danger' });
    expect(result.current.pendingId).toBeNull();

    await act(async () => {
      await retry.handler();
    });
    expect(update).toHaveBeenCalledTimes(2);
  });

  test('ignores a second action while one is running', async () => {
    const saving = deferred<Appointment>();
    update.mockReturnValue(saving.promise);
    const { result } = renderHook(() => useAppointmentActions());

    let running: Promise<void> = Promise.resolve();
    act(() => {
      running = result.current.toggleComplete(bath);
    });
    await act(() => result.current.toggleComplete(bath));
    expect(update).toHaveBeenCalledTimes(1);

    await act(async () => {
      saving.resolve(bath);
      await running;
    });
  });

  test('deletes after confirmation, showing it as pending meanwhile', async () => {
    const deleting = deferred<void>();
    remove.mockReturnValue(deleting.promise);
    const { result } = renderHook(() => useAppointmentActions());

    act(() => result.current.askDelete(bath));
    const confirm = presentAlert.mock.calls[0][0].buttons.find((button: { text: string }) => button.text === 'Excluir');

    act(() => confirm.handler());
    expect(remove).toHaveBeenCalledWith('a1');
    expect(result.current.pendingId).toBe('a1');

    await act(async () => {
      deleting.resolve();
      await deleting.promise;
    });
    expect(result.current.pendingId).toBeNull();
    expect(presentToast).toHaveBeenCalledWith(expect.objectContaining({ message: 'Compromisso excluído.' }));
  });

  test('retries a failed delete without asking again', async () => {
    remove.mockRejectedValueOnce(new Error('Não foi possível conectar.')).mockResolvedValueOnce(undefined);
    const { result } = renderHook(() => useAppointmentActions());

    act(() => result.current.askDelete(bath));
    const confirm = presentAlert.mock.calls[0][0].buttons.find((button: { text: string }) => button.text === 'Excluir');
    await act(async () => {
      await confirm.handler();
    });

    await act(async () => {
      await lastErrorToast().retry.handler();
    });
    expect(remove).toHaveBeenCalledTimes(2);
    expect(presentAlert).toHaveBeenCalledTimes(1);
  });

  test('closes the current notice before showing the next one', async () => {
    // O useIonToast ignora um novo aviso enquanto o anterior ainda está aberto.
    update.mockResolvedValue(bath);
    const { result } = renderHook(() => useAppointmentActions());

    await act(() => result.current.toggleComplete(bath));

    expect(dismissToast).toHaveBeenCalled();
    expect(dismissToast.mock.invocationCallOrder[0]).toBeLessThan(presentToast.mock.invocationCallOrder[0]);
  });
});
