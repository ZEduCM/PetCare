import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { cameraOutline, medkitOutline, pawOutline, scaleOutline } from 'ionicons/icons';
import { useParams } from 'react-router-dom';

import { ErrorBanner, Loading, Placeholder } from '../components/Feedback';
import PetAvatar from '../components/PetAvatar';
import { useBusyTask } from '../hooks/useBusyTask';
import { usePetPhotoSheet } from '../hooks/usePetPhotoSheet';
import { formatAge, formatDate, formatWeight, petIcon } from '../lib/format';
import { pickPhoto, type PhotoSource } from '../services/camera';
import { refresh, removePetPhoto, setPetPhoto, usePetCareData } from '../services/store';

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
  const { pets, loaded, retrying, error } = usePetCareData();
  const pet = pets.find((item) => item.id === petId);
  const openPhotoSheet = usePetPhotoSheet();
  // Ocupado desde a escolha da foto até o fim do envio: um envio por vez.
  const photoTask = useBusyTask();

  function choosePhoto(source: PhotoSource) {
    if (!pet) return;
    void photoTask.run(async () => {
      const photo = await pickPhoto(source);
      if (photo) await setPetPhoto(pet.id, photo);
    });
  }

  function removePhoto() {
    if (!pet) return;
    void photoTask.run(() => removePetPhoto(pet.id));
  }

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
        <ErrorBanner message={error} retrying={retrying} onRetry={refresh} />
        {photoTask.error && <ErrorBanner message={photoTask.error} />}

        {!loaded ? (
          !error && !retrying && <Loading label="Carregando pet" />
        ) : !pet ? (
          <Placeholder>Pet não encontrado.</Placeholder>
        ) : (
          <>
            <section className="profile-hero">
              <PetAvatar className="profile-avatar" name={pet.name} photoUrl={pet.photoUrl} emoji={petIcon(pet)}>
                <button
                  type="button"
                  className="avatar-button"
                  aria-label={`Alterar foto de ${pet.name}`}
                  disabled={photoTask.busy}
                  onClick={() =>
                    openPhotoSheet({
                      canRemove: Boolean(pet.photoUrl),
                      onChoose: choosePhoto,
                      onRemove: removePhoto,
                    })
                  }
                >
                  {photoTask.busy ? (
                    <IonSpinner name="crescent" />
                  ) : (
                    <IonIcon icon={cameraOutline} aria-hidden="true" />
                  )}
                </button>
              </PetAvatar>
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
