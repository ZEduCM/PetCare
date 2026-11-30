import { IonButton, IonIcon, IonInput, IonSelect, IonSelectOption, IonSpinner, IonTextarea } from '@ionic/react';
import { cameraOutline } from 'ionicons/icons';
import { useState, type FormEvent } from 'react';

import { usePetPhotoSheet } from '../hooks/usePetPhotoSheet';
import { PET_TYPES, typeEmoji } from '../lib/format';
import { normalizeWeight, validatePet, type FieldErrors, type PetForm } from '../lib/validation';
import { errorMessage } from '../services/api';
import { pickPhoto, type PhotoSource } from '../services/camera';
import { createPet, setPetPhoto } from '../services/store';
import type { Pet } from '../types';

import { ErrorBanner } from './Feedback';
import PetAvatar from './PetAvatar';
import SheetModal from './SheetModal';

const emptyForm: PetForm = {
  name: '',
  type: 'Cachorro',
  breed: '',
  age: '',
  weight: '',
  vaccine: '',
  description: '',
};

function invalid(error?: string) {
  return error ? 'pc-field ion-invalid ion-touched' : 'pc-field';
}

interface PetFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** photoFailed: o pet foi salvo, mas o envio da foto falhou. */
  onSaved: (pet: Pet, photoFailed: boolean) => void;
}

export default function PetFormModal({ isOpen, onClose, onSaved }: PetFormModalProps): React.JSX.Element {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<FieldErrors<PetForm>>({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);
  const [photo, setPhoto] = useState('');
  const openPhotoSheet = usePetPhotoSheet();

  function change(field: keyof PetForm, value: string | null | undefined) {
    setForm((current) => ({ ...current, [field]: value ?? '' }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function choosePhoto(source: PhotoSource) {
    setApiError('');
    try {
      const picked = await pickPhoto(source);
      if (picked) setPhoto(picked);
    } catch (err) {
      setApiError(errorMessage(err));
    }
  }

  function close() {
    if (saving) return;
    setErrors({});
    setApiError('');
    onClose();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const found = validatePet(form);
    setErrors(found);
    setApiError('');
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const pet = await createPet({
        name: form.name.trim(),
        type: form.type,
        breed: form.breed.trim(),
        age: form.age.trim(),
        weight: normalizeWeight(form.weight),
        vaccine: form.vaccine,
        icon: '🐾',
        description: form.description.trim(),
      });
      // O pet já foi salvo: uma falha na foto não desfaz o cadastro.
      let photoFailed = false;
      if (photo) {
        try {
          await setPetPhoto(pet.id, photo);
        } catch {
          photoFailed = true;
        }
      }
      setForm(emptyForm);
      setPhoto('');
      onSaved(pet, photoFailed);
    } catch (err) {
      setApiError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SheetModal isOpen={isOpen} title="Cadastrar novo pet" onClose={close} locked={saving}>
      <form className="form-grid" onSubmit={save} noValidate>
        <div className="photo-field">
          <PetAvatar
            className="profile-avatar"
            name={form.name.trim() || 'pet'}
            photoUrl={photo}
            emoji={typeEmoji(form.type)}
          />
          <IonButton
            fill="outline"
            size="small"
            disabled={saving}
            onClick={() =>
              openPhotoSheet({
                canRemove: Boolean(photo),
                onChoose: (source) => void choosePhoto(source),
                onRemove: () => setPhoto(''),
              })
            }
          >
            <IonIcon slot="start" icon={cameraOutline} aria-hidden="true" />
            {photo ? 'Trocar foto' : 'Adicionar foto'}
          </IonButton>
        </div>

        <IonInput
          className={invalid(errors.name)}
          label="Nome *"
          labelPlacement="stacked"
          fill="outline"
          maxlength={100}
          placeholder="Nome do pet"
          value={form.name}
          errorText={errors.name}
          onIonInput={(event) => change('name', event.detail.value)}
        />

        <IonSelect
          className="pc-field"
          label="Tipo *"
          labelPlacement="stacked"
          fill="outline"
          interface="action-sheet"
          cancelText="Cancelar"
          value={form.type}
          onIonChange={(event) => change('type', event.detail.value)}
        >
          {PET_TYPES.map((type) => (
            <IonSelectOption key={type} value={type}>
              {type}
            </IonSelectOption>
          ))}
        </IonSelect>

        <IonInput
          className={invalid(errors.breed)}
          label="Raça *"
          labelPlacement="stacked"
          fill="outline"
          maxlength={100}
          placeholder="Raça do pet"
          value={form.breed}
          errorText={errors.breed}
          onIonInput={(event) => change('breed', event.detail.value)}
        />

        <div className="form-row">
          <IonInput
            className={invalid(errors.age)}
            label="Idade *"
            labelPlacement="stacked"
            fill="outline"
            inputmode="numeric"
            placeholder="Anos"
            value={form.age}
            errorText={errors.age}
            onIonInput={(event) => change('age', event.detail.value)}
          />
          <IonInput
            className={invalid(errors.weight)}
            label="Peso (kg) *"
            labelPlacement="stacked"
            fill="outline"
            inputmode="decimal"
            placeholder="Ex.: 4,2"
            value={form.weight}
            errorText={errors.weight}
            onIonInput={(event) => change('weight', event.detail.value)}
          />
        </div>

        <IonInput
          className="pc-field"
          label="Próxima vacina"
          labelPlacement="stacked"
          fill="outline"
          type="date"
          value={form.vaccine}
          onIonInput={(event) => change('vaccine', event.detail.value)}
        />

        <IonTextarea
          className="pc-field"
          label="Observações"
          labelPlacement="stacked"
          fill="outline"
          autoGrow
          rows={3}
          maxlength={1000}
          placeholder="Informações importantes sobre o pet"
          value={form.description}
          onIonInput={(event) => change('description', event.detail.value)}
        />

        {apiError && <ErrorBanner message={apiError} />}

        <IonButton className="submit-button" type="submit" expand="block" disabled={saving} aria-busy={saving}>
          {saving && <IonSpinner slot="start" name="crescent" aria-hidden="true" />}
          Salvar pet
        </IonButton>
      </form>
    </SheetModal>
  );
}
