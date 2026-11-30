import { IonIcon, IonItem, IonItemOption, IonItemOptions, IonItemSliding, IonLabel } from '@ionic/react';
import {
  arrowUndoOutline,
  calendarClearOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  createOutline,
  timeOutline,
  trashOutline,
} from 'ionicons/icons';
import { useRef } from 'react';

import { categoryIcon, formatDate } from '../lib/format';
import type { Appointment } from '../types';

interface AppointmentItemProps {
  appointment: Appointment;
  onView: (appointment: Appointment) => void;
}

export function AppointmentItem({ appointment, onView }: AppointmentItemProps): React.JSX.Element {
  const { completed } = appointment;

  return (
    <IonItem
      button
      detail={false}
      className={completed ? 'completed' : undefined}
      onClick={() => onView(appointment)}
      aria-label={`${appointment.title}, ${appointment.pet}, ${formatDate(appointment.date)} às ${appointment.time}${completed ? ', concluído' : ''}. Ver detalhes`}
    >
      <div slot="start" className="emoji-avatar cream" aria-hidden="true">
        {categoryIcon[appointment.category] ?? '🐾'}
      </div>
      <IonLabel>
        <h3>{appointment.title}</h3>
        <p>
          {appointment.pet} · {appointment.category}
        </p>
        <p className="appointment-meta">
          <IonIcon icon={calendarClearOutline} aria-hidden="true" /> {formatDate(appointment.date)}
          <IonIcon icon={timeOutline} aria-hidden="true" /> {appointment.time}
        </p>
      </IonLabel>
      {completed && (
        <IonIcon slot="end" className="status-icon" color="primary" icon={checkmarkCircle} aria-hidden="true" />
      )}
    </IonItem>
  );
}

interface SlidingAppointmentItemProps extends AppointmentItemProps {
  onComplete: (appointment: Appointment) => void;
  onEdit: (appointment: Appointment) => void;
  onDelete: (appointment: Appointment) => void;
}

/** Item com ações ao deslizar: concluir (direita) e editar/excluir (esquerda). */
export function SlidingAppointmentItem({
  appointment,
  onView,
  onComplete,
  onEdit,
  onDelete,
}: SlidingAppointmentItemProps): React.JSX.Element {
  const sliding = useRef<HTMLIonItemSlidingElement>(null);

  function run(action: (appointment: Appointment) => void) {
    sliding.current?.close();
    action(appointment);
  }

  return (
    <IonItemSliding ref={sliding}>
      <IonItemOptions side="start">
        <IonItemOption color="primary" onClick={() => run(onComplete)}>
          <IonIcon
            slot="top"
            icon={appointment.completed ? arrowUndoOutline : checkmarkCircleOutline}
            aria-hidden="true"
          />
          {appointment.completed ? 'Reabrir' : 'Concluir'}
        </IonItemOption>
      </IonItemOptions>

      <AppointmentItem appointment={appointment} onView={onView} />

      <IonItemOptions side="end">
        <IonItemOption color="medium" onClick={() => run(onEdit)}>
          <IonIcon slot="top" icon={createOutline} aria-hidden="true" />
          Editar
        </IonItemOption>
        <IonItemOption color="danger" onClick={() => run(onDelete)}>
          <IonIcon slot="top" icon={trashOutline} aria-hidden="true" />
          Excluir
        </IonItemOption>
      </IonItemOptions>
    </IonItemSliding>
  );
}
