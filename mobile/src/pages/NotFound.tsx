import { IonButton, IonContent, IonPage } from '@ionic/react';

export default function NotFound(): React.JSX.Element {
  return (
    <IonPage>
      <IonContent>
        <main className="not-found">
          <section>
            <p className="eyebrow">ERRO 404</p>
            <h1>Página não encontrada</h1>
            <p>Não encontramos a página que você tentou acessar.</p>
            <IonButton routerLink="/tabs/inicio" routerDirection="root">
              Voltar ao painel
            </IonButton>
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
}
