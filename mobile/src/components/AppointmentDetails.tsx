import { IonButton, IonIcon } from '@ionic/react';
import { arrowUndoOutline, checkmarkCircleOutline, createOutline, trashOutline } from 'ionicons/icons';
import { useState } from 'react';

import { formatDate } from '../lib/format';
import type { Appointment } from '../types';

import SheetModal from './SheetModal';

interface AppointmentDetailsProps {
  /** Compromisso aberto; `undefined` fecha a janela. */
  appointment?: Appointment;
  onClose: () => void;
  onComplete: (appointment: Appointment) => void;
  onEdit?: (appointment: Appointment) => void;
  onDelete?: (appointment: Appointment) => void;
}

export default function AppointmentDetails({
  appointment,
  onClose,
  onComplete,
  onEdit,
  onDelete,
}: AppointmentDetailsProps): React.JSX.Element {
  // Mantém o último compromisso na tela durante a animação de fechar.
  const [shown, setShown] = useState(appointment);
  if (appointment && appointment !== shown) setShown(appointment);

  return (
    <SheetModal isOpen={Boolean(appointment)} title="Detalhes do compromisso" onClose={onClose}>
      {shown && (
        <>
          <dl className="details-list">
            <dt>Compromisso</dt>
            <dd>{shown.title}</dd>

            <dt>Pet</dt>
            <dd>{shown.pet}</dd>

            <dt>Categoria</dt>
            <dd>{shown.category}</dd>

            <dt>Data</dt>
            <dd>{formatDate(shown.date)}</dd>

            <dt>Horário</dt>
            <dd>{shown.time}</dd>

            <dt>Situação</dt>
            <dd>{shown.completed ? 'Concluído' : 'Pendente'}</dd>

            <dt>Observações</dt>
            <dd>{shown.notes || 'Nenhuma observação.'}</dd>
          </dl>

          <div className="modal-actions">
            <IonButton expand="block" onClick={() => onComplete(shown)}>
              <IonIcon
                slot="start"
                icon={shown.completed ? arrowUndoOutline : checkmarkCircleOutline}
                aria-hidden="true"
              />
              {shown.completed ? 'Marcar como pendente' : 'Marcar como concluído'}
            </IonButton>
            {onEdit && (
              <IonButton expand="block" fill="outline" onClick={() => onEdit(shown)}>
                <IonIcon slot="start" icon={createOutline} aria-hidden="true" />
                Editar
              </IonButton>
            )}
            {onDelete && (
              <IonButton expand="block" fill="clear" color="danger" onClick={() => onDelete(shown)}>
                <IonIcon slot="start" icon={trashOutline} aria-hidden="true" />
                Excluir
              </IonButton>
            )}
          </div>
        </>
      )}
    </SheetModal>
  );
}
