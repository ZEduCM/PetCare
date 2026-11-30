import { useIonAlert, useIonToast } from '@ionic/react';
import { useState } from 'react';

import { errorMessage } from '../services/api';
import { deleteAppointment, updateAppointment } from '../services/store';
import type { Appointment } from '../types';

/** Concluir e excluir compromissos, com confirmação e aviso de erro. */
export interface AppointmentActions {
  actionError: string;
  toggleComplete: (item: Appointment) => Promise<void>;
  askDelete: (item: Appointment) => void;
}

export function useAppointmentActions(): AppointmentActions {
  const [presentAlert] = useIonAlert();
  const [presentToast] = useIonToast();
  const [actionError, setActionError] = useState('');

  async function toggleComplete(item: Appointment) {
    setActionError('');
    try {
      await updateAppointment(item.id, { completed: !item.completed });
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  async function remove(item: Appointment) {
    setActionError('');
    try {
      await deleteAppointment(item.id);
      presentToast({ message: 'Compromisso excluído.', duration: 2000, position: 'top' });
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  function askDelete(item: Appointment) {
    presentAlert({
      header: 'Excluir compromisso',
      message: `Deseja realmente excluir “${item.title}”${item.pet ? ` de ${item.pet}` : ''}? Essa ação não pode ser desfeita.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Excluir', role: 'destructive', handler: () => void remove(item) },
      ],
    });
  }

  return { actionError, toggleComplete, askDelete };
}
