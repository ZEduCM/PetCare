import { IonButton, IonIcon, IonSpinner } from '@ionic/react';
import { paw, refreshOutline } from 'ionicons/icons';
import type { ReactNode } from 'react';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  /** Nova tentativa em andamento: o aviso vira o cartão de carregamento. */
  retrying?: boolean;
}

export function ErrorBanner({ message, onRetry, retrying = false }: ErrorBannerProps): React.JSX.Element | null {
  if (retrying) {
    return (
      <div className="retry-card" role="status">
        <div className="retry-mark" aria-hidden="true">
          <svg className="retry-ring" viewBox="0 0 80 80">
            <circle className="retry-track" cx="40" cy="40" r="36" />
            <circle className="retry-arc" cx="40" cy="40" r="36" />
          </svg>
          <IonIcon icon={paw} />
        </div>
        <strong>Tentando conectar…</strong>
        <span>Buscando seus pets e compromissos.</span>
      </div>
    );
  }

  if (!message) return null;

  return (
    <div className="error-banner" role="alert">
      <span>{message}</span>
      {onRetry && (
        <IonButton fill="clear" size="small" onClick={onRetry}>
          <IonIcon slot="start" icon={refreshOutline} aria-hidden="true" />
          Tentar novamente
        </IonButton>
      )}
    </div>
  );
}

export function Loading({ label }: { label: string }): React.JSX.Element {
  return (
    <div className="loading-block" role="status">
      <IonSpinner name="crescent" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Placeholder({ children }: { children: ReactNode }): React.JSX.Element {
  return <div className="placeholder">{children}</div>;
}
