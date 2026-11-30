import { useIonAlert, useIonToast } from '@ionic/react';
import { useRef, useState } from 'react';

import { errorMessage } from '../services/api';
import { deleteAppointment, updateAppointment } from '../services/store';
import type { Appointment } from '../types';

/** Concluir e excluir compromissos, com carregamento, confirmação e avisos. */
export interface AppointmentActions {
  /** Compromisso com uma ação em andamento (mostra o carregamento). */
  pendingId: string | null;
  toggleComplete: (item: Appointment) => Promise<void>;
  askDelete: (item: Appointment) => void;
}

export function useAppointmentActions(): AppointmentActions {
  const [presentAlert] = useIonAlert();
  const [presentToast, dismissToast] = useIonToast();
  const [pendingId, setPendingId] = useState<string | null>(null);
  // Trava síncrona: dois toques seguidos não disparam duas requisições.
  const running = useRef(false);

  // O useIonToast ignora um aviso novo enquanto o anterior ainda está aberto
  // (ou fechando): fecha o atual antes de mostrar o próximo.
  function notify(options: Parameters<typeof presentToast>[0]) {
    void (async () => {
      await dismissToast();
      await presentToast(options);
    })();
  }

  function showSuccess(message: string) {
    notify({ message, duration: 2000, position: 'top' });
  }

  // O toast fica por cima de qualquer janela aberta (os detalhes, por
  // exemplo), e "Tentar de novo" repete a ação sem perder o que já se fez.
  function showError(err: unknown, retry: () => Promise<void>) {
    notify({
      message: errorMessage(err),
      color: 'danger',
      duration: 6000,
      position: 'top',
      buttons: [{ text: 'Tentar de novo', handler: () => void retry() }],
    });
  }

  async function runFor(item: Appointment, action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setPendingId(item.id);
    try {
      await action();
    } finally {
      running.current = false;
      setPendingId(null);
    }
  }

  async function toggleComplete(item: Appointment): Promise<void> {
    await runFor(item, async () => {
      try {
        await updateAppointment(item.id, { completed: !item.completed });
        showSuccess(item.completed ? 'Compromisso marcado como pendente.' : 'Compromisso concluído.');
      } catch (err) {
        showError(err, () => toggleComplete(item));
      }
    });
  }

  async function remove(item: Appointment): Promise<void> {
    await runFor(item, async () => {
      try {
        await deleteAppointment(item.id);
        showSuccess('Compromisso excluído.');
      } catch (err) {
        showError(err, () => remove(item));
      }
    });
  }

  function askDelete(item: Appointment) {
    void presentAlert({
      header: 'Excluir compromisso',
      message: `Deseja realmente excluir “${item.title}”${item.pet ? ` de ${item.pet}` : ''}? Essa ação não pode ser desfeita.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Excluir', role: 'destructive', handler: () => void remove(item) },
      ],
    });
  }

  return { pendingId, toggleComplete, askDelete };
}
