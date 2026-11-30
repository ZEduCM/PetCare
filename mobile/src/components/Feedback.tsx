import { IonButton, IonIcon, IonSpinner } from '@ionic/react';
import { refreshOutline } from 'ionicons/icons';
import type { ReactNode } from 'react';

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }): React.JSX.Element {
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
