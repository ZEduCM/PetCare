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
import { useState } from 'react';
import { useParams } from 'react-router-dom';

import { ErrorBanner, Loading, Placeholder } from '../components/Feedback';
import PetAvatar from '../components/PetAvatar';
import PetPhotoSheet from '../components/PetPhotoSheet';
import { formatAge, formatDate, formatWeight, petIcon } from '../lib/format';
import { errorMessage } from '../services/api';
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
  const { pets, loaded, error } = usePetCareData();
  const pet = pets.find((item) => item.id === petId);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photoError, setPhotoError] = useState('');

  /** Envia a foto (ou a remoção) sem deixar dois envios ao mesmo tempo. */
  async function savePhoto(change: () => Promise<unknown>) {
    if (saving) return;
    setSaving(true);
    try {
      await change();
    } catch (err) {
      setPhotoError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function choosePhoto(source: PhotoSource) {
    if (!pet) return;
    setPhotoError('');
    let photo: string | null;
    try {
      photo = await pickPhoto(source);
    } catch (err) {
      setPhotoError(errorMessage(err));
      return;
    }
    if (photo) await savePhoto(() => setPetPhoto(pet.id, photo));
  }

  function removePhoto() {
    if (!pet) return;
    setPhotoError('');
    void savePhoto(() => removePetPhoto(pet.id));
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
        {error && <ErrorBanner message={error} onRetry={refresh} />}
        {photoError && <ErrorBanner message={photoError} />}

        {!loaded ? (
          !error && <Loading label="Carregando pet" />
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
                  disabled={saving}
                  onClick={() => setSheetOpen(true)}
                >
                  {saving ? <IonSpinner name="crescent" /> : <IonIcon icon={cameraOutline} aria-hidden="true" />}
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

            <PetPhotoSheet
              isOpen={sheetOpen}
              canRemove={Boolean(pet.photoUrl)}
              onDismiss={() => setSheetOpen(false)}
              onChoose={(source) => void choosePhoto(source)}
              onRemove={removePhoto}
            />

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
