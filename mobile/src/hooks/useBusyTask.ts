import { useCallback, useRef, useState } from 'react';

import { errorMessage } from '../services/api';

export interface BusyTask {
  busy: boolean;
  error: string;
  /** Roda a tarefa, a menos que outra ainda esteja rodando. */
  run: (task: () => Promise<unknown>) => Promise<void>;
}

/**
 * Uma tarefa por vez (escolher e enviar a foto, por exemplo), ocupada desde o
 * primeiro instante. A trava fica num ref para valer também em closures
 * antigas, como o onDidDismiss da janela de foto.
 */
export function useBusyTask(): BusyTask {
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = useCallback(async (task: () => Promise<unknown>) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  return { busy, error, run };
}
