import { IonBackButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { medkitOutline, pawOutline, scaleOutline } from 'ionicons/icons';
import { useParams } from 'react-router-dom';

import { ErrorBanner, Loading, Placeholder } from '../components/Feedback';
import { formatAge, formatDate, formatWeight, petIcon } from '../lib/format';
import { refresh, usePetCareData } from '../services/store';

function Detail({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="detail">
      <IonIcon icon={icon} aria-hidden="true" />
      <span>
        <small>{label}</small>
        <strong>{value}</strong>
      </span>
    </div>
  );
}

export default function PetProfile(): React.JSX.Element {
  const { petId } = useParams<{ petId: string }>();
  const { pets, loaded, error } = usePetCareData();
  const pet = pets.find((item) => item.id === petId);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/pets" text="Voltar" />
          </IonButtons>
          <IonTitle>{pet?.name ?? 'Perfil do pet'}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {error && <ErrorBanner message={error} onRetry={refresh} />}

        {!loaded ? (
          !error && <Loading label="Carregando pet" />
        ) : !pet ? (
          <Placeholder>Pet não encontrado.</Placeholder>
        ) : (
          <>
            <section className="profile-hero">
              <div className="profile-avatar" aria-hidden="true">
                {petIcon(pet)}
              </div>
              <div>
                <p className="eyebrow">PERFIL DO PET</p>
                <h1>{pet.name}</h1>
                <p className="muted">
                  {pet.type} · {pet.breed}
                </p>
              </div>
            </section>

            <div className="detail-grid">
              <Detail icon={pawOutline} label="Idade" value={formatAge(pet.age)} />
              <Detail icon={scaleOutline} label="Peso" value={formatWeight(pet.weight)} />
              <Detail icon={medkitOutline} label="Próxima vacina" value={formatDate(pet.vaccine) || 'Não informada'} />
            </div>

            <section className="about">
              <h2>Sobre {pet.name}</h2>
              <p>{pet.description || 'Nenhuma observação.'}</p>
            </section>
          </>
        )}
      </IonContent>
    </IonPage>
  );
}
