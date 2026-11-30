import { act, renderHook } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { useBusyTask } from './useBusyTask';

function deferred() {
  let resolve: () => void = () => undefined;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('useBusyTask', () => {
  test('is busy from the start of a task and ignores a second one meanwhile', async () => {
    const first = deferred();
    const second = vi.fn(async () => undefined);
    const { result } = renderHook(() => useBusyTask());

    let running: Promise<void> = Promise.resolve();
    act(() => {
      running = result.current.run(() => first.promise);
    });
    expect(result.current.busy).toBe(true);

    await act(() => result.current.run(second));
    expect(second).not.toHaveBeenCalled();

    await act(async () => {
      first.resolve();
      await running;
    });
    expect(result.current.busy).toBe(false);
  });

  test('ignores a second task started from the same render', async () => {
    const first = deferred();
    const second = vi.fn(async () => undefined);
    const { result } = renderHook(() => useBusyTask());
    const { run } = result.current;

    let running: Promise<void> = Promise.resolve();
    act(() => {
      running = run(() => first.promise);
    });
    await act(() => run(second));

    expect(second).not.toHaveBeenCalled();
    await act(async () => {
      first.resolve();
      await running;
    });
  });

  test('shows the error of a failed task and frees the next one', async () => {
    const { result } = renderHook(() => useBusyTask());

    await act(() => result.current.run(() => Promise.reject(new Error('Sem conexão.'))));
    expect(result.current.error).toBe('Sem conexão.');
    expect(result.current.busy).toBe(false);

    await act(() => result.current.run(async () => undefined));
    expect(result.current.error).toBe('');
  });
});
