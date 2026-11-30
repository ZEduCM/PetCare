import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
  useIonAlert,
} from '@ionic/react';
import { logOutOutline, paw } from 'ionicons/icons';
import type { ReactNode } from 'react';

import { logout } from '../services/session';

interface AppHeaderProps {
  /** Tela interna: mostra "Voltar", que leva a este endereço se não houver histórico. */
  backHref?: string;
  /** Barras extras abaixo do cabeçalho (ex.: os filtros da Agenda). */
  children?: ReactNode;
}

/** Cabeçalho do PetCare, igual em todas as telas: marca, Voltar (se houver) e Sair. */
export default function AppHeader({ backHref, children }: AppHeaderProps): React.JSX.Element {
  const [presentAlert] = useIonAlert();

  function confirmLogout() {
    void presentAlert({
      header: 'Sair do PetCare',
      message: 'Deseja encerrar a sessão neste aparelho?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Sair', role: 'confirm', handler: () => void logout() },
      ],
    });
  }

  return (
    <IonHeader>
      <IonToolbar>
        {backHref && (
          <IonButtons slot="start">
            <IonBackButton defaultHref={backHref} text="Voltar" />
          </IonButtons>
        )}
        <IonTitle>
          <span className="brand-title">
            <span className="brand-badge" aria-hidden="true">
              <IonIcon icon={paw} />
            </span>
            PetCare
          </span>
        </IonTitle>
        <IonButtons slot="end">
          <IonButton onClick={confirmLogout} aria-label="Sair">
            <IonIcon slot="icon-only" icon={logOutOutline} aria-hidden="true" />
          </IonButton>
        </IonButtons>
      </IonToolbar>
      {children}
    </IonHeader>
  );
}
