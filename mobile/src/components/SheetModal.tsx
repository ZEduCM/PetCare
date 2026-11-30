import { IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonModal, IonTitle, IonToolbar } from '@ionic/react';
import { close } from 'ionicons/icons';
import type { ReactNode } from 'react';

interface SheetModalProps {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Impede fechar enquanto algo está sendo salvo. */
  locked?: boolean;
}

export default function SheetModal({
  isOpen,
  title,
  onClose,
  children,
  locked = false,
}: SheetModalProps): React.JSX.Element {
  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} canDismiss={!locked}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{title}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose} disabled={locked} aria-label="Fechar janela">
              <IonIcon slot="icon-only" icon={close} aria-hidden="true" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">{children}</IonContent>
    </IonModal>
  );
}
