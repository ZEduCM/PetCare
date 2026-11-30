import {
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  useIonToast,
} from '@ionic/react';
import { add } from 'ionicons/icons';
import { useState } from 'react';

import { ErrorBanner, Loading, Placeholder } from '../components/Feedback';
import PetAvatar from '../components/PetAvatar';
import PetFormModal from '../components/PetFormModal';
import { petIcon } from '../lib/format';
import { refresh, usePetCareData } from '../services/store';

export default function Pets(): React.JSX.Element {
  const { pets, loaded, fetching, retrying, error } = usePetCareData();
  const loading = fetching && !loaded;
  // Tentando de novo sem nada carregado: o cartão de carregamento basta.
  const waiting = retrying && !loaded;
  const [formOpen, setFormOpen] = useState(false);
  const [presentToast] = useIonToast();

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Pets</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding with-fab">
        <IonRefresher
          slot="fixed"
          onIonRefresh={async (event) => {
            await refresh();
            event.detail.complete();
          }}
        >
          <IonRefresherContent />
        </IonRefresher>

        <section className="page-intro">
          <h1>Seus pets</h1>
          <p>Selecione um pet para ver seus detalhes.</p>
        </section>

        <ErrorBanner message={error} retrying={retrying} onRetry={refresh} />

        {waiting ? null : loading ? (
          <Placeholder>
            <Loading label="Carregando pets" />
          </Placeholder>
        ) : pets.length === 0 ? (
          <Placeholder>
            {error ? (
              'Não foi possível carregar os pets.'
            ) : (
              <>
                <p>Você ainda não cadastrou nenhum pet.</p>
                <IonButton onClick={() => setFormOpen(true)}>Cadastrar pet</IonButton>
              </>
            )}
          </Placeholder>
        ) : (
          <IonList className="pc-list">
            {pets.map((pet) => (
              <IonItem key={pet.id} button detail routerLink={`/tabs/pets/${pet.id}`}>
                <PetAvatar
                  slot="start"
                  className="emoji-avatar"
                  name={pet.name}
                  photoUrl={pet.photoUrl}
                  emoji={petIcon(pet)}
                />
                <IonLabel>
                  <h2>{pet.name}</h2>
                  <p>
                    {pet.type} · {pet.breed}
                  </p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton onClick={() => setFormOpen(true)} aria-label="Cadastrar pet">
            <IonIcon icon={add} aria-hidden="true" />
          </IonFabButton>
        </IonFab>

        <PetFormModal
          isOpen={formOpen}
          onClose={() => setFormOpen(false)}
          onSaved={(pet, photoError) => {
            setFormOpen(false);
            presentToast(
              photoError
                ? {
                    message: `Pet cadastrado, mas a foto não foi enviada. Tente de novo no perfil. Motivo: ${photoError}`,
                    duration: 4000,
                    position: 'top',
                    color: 'warning',
                  }
                : { message: `${pet.name} foi cadastrado!`, duration: 2000, position: 'top' },
            );
          }}
        />
      </IonContent>
    </IonPage>
  );
}
