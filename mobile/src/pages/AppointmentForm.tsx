import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  useIonRouter,
  useIonToast,
} from '@ionic/react';
import { saveOutline } from 'ionicons/icons';
import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';

import { ErrorBanner, Loading, Placeholder } from '../components/Feedback';
import { CATEGORIES, petIcon } from '../lib/format';
import { validateAppointment, type FieldErrors } from '../lib/validation';
import { errorMessage } from '../services/api';
import { createAppointment, refresh, updateAppointment, usePetCareData } from '../services/store';
import type { Appointment, AppointmentInput, Pet } from '../types';

const empty: AppointmentInput = {
  title: '',
  petId: '',
  category: '',
  date: '',
  time: '',
  notes: '',
};

function toInput(item: Appointment): AppointmentInput {
  const { title, petId, category, date, time, notes, completed } = item;
  return { title, petId, category, date, time, notes, completed };
}

function invalid(error?: string) {
  return error ? 'pc-field ion-invalid ion-touched' : 'pc-field';
}

export default function AppointmentForm(): React.JSX.Element {
  const { id } = useParams<{ id?: string }>();
  const editing = Boolean(id);
  const { pets, appointments, loaded, fetching, error } = usePetCareData();
  const item = appointments.find((current) => current.id === id);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/agenda" text="Voltar" />
          </IonButtons>
          <IonTitle>{editing ? 'Editar compromisso' : 'Novo compromisso'}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <section className="page-intro">
          <p className="eyebrow">{editing ? 'EDITAR' : 'NOVO'}</p>
          <h1>{editing ? 'Editar compromisso' : 'Novo compromisso'}</h1>
          <p>Preencha os dados para organizar a rotina do seu pet.</p>
        </section>

        {error && <ErrorBanner message={error} onRetry={refresh} />}

        {editing && !loaded ? (
          !error && <Loading label="Carregando compromisso" />
        ) : editing && !item ? (
          <Placeholder>Compromisso não encontrado.</Placeholder>
        ) : (
          <AppointmentFields
            key={item?.id ?? 'novo'}
            id={id}
            initial={item ? toInput(item) : empty}
            pets={pets}
            loadingPets={fetching && !loaded}
          />
        )}
      </IonContent>
    </IonPage>
  );
}

interface AppointmentFieldsProps {
  id?: string;
  initial: AppointmentInput;
  pets: Pet[];
  loadingPets: boolean;
}

function AppointmentFields({ id, initial, pets, loadingPets }: AppointmentFieldsProps) {
  const router = useIonRouter();
  const [presentToast] = useIonToast();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors<AppointmentInput>>({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);

  function change(field: keyof AppointmentInput, value: string | null | undefined) {
    setForm((current) => ({ ...current, [field]: value ?? '' }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function leave() {
    if (router.canGoBack()) router.goBack();
    else router.push('/tabs/agenda', 'back', 'replace');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const found = validateAppointment(form);
    setErrors(found);
    setApiError('');
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      const data = { ...form, title: form.title.trim(), notes: form.notes.trim() };
      if (id) await updateAppointment(id, data);
      else await createAppointment(data);
      presentToast({ message: 'Compromisso salvo.', duration: 2000, position: 'top' });
      leave();
    } catch (err) {
      setApiError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={submit} noValidate>
      {apiError && <ErrorBanner message={apiError} />}

      <IonInput
        className={invalid(errors.title)}
        label="Nome do compromisso *"
        labelPlacement="stacked"
        fill="outline"
        placeholder="Ex.: Banho do Thor"
        value={form.title}
        errorText={errors.title}
        onIonInput={(event) => change('title', event.detail.value)}
      />

      <IonSelect
        className={invalid(errors.petId)}
        label={loadingPets ? 'Pet * (carregando…)' : 'Pet *'}
        labelPlacement="stacked"
        fill="outline"
        interface="action-sheet"
        cancelText="Cancelar"
        placeholder="Selecione"
        disabled={loadingPets}
        value={form.petId}
        errorText={errors.petId}
        helperText={!loadingPets && pets.length === 0 ? 'Cadastre um pet na aba Pets primeiro.' : undefined}
        onIonChange={(event) => change('petId', event.detail.value)}
      >
        {pets.map((pet) => (
          <IonSelectOption key={pet.id} value={pet.id}>
            {petIcon(pet)} {pet.name}
          </IonSelectOption>
        ))}
      </IonSelect>

      <IonSelect
        className={invalid(errors.category)}
        label="Categoria *"
        labelPlacement="stacked"
        fill="outline"
        interface="action-sheet"
        cancelText="Cancelar"
        placeholder="Selecione"
        value={form.category}
        errorText={errors.category}
        onIonChange={(event) => change('category', event.detail.value)}
      >
        {CATEGORIES.map((category) => (
          <IonSelectOption key={category} value={category}>
            {category}
          </IonSelectOption>
        ))}
      </IonSelect>

      <div className="form-row">
        <IonInput
          className={invalid(errors.date)}
          label="Data *"
          labelPlacement="stacked"
          fill="outline"
          type="date"
          value={form.date}
          errorText={errors.date}
          onIonInput={(event) => change('date', event.detail.value)}
        />
        <IonInput
          className={invalid(errors.time)}
          label="Horário *"
          labelPlacement="stacked"
          fill="outline"
          type="time"
          value={form.time}
          errorText={errors.time}
          onIonInput={(event) => change('time', event.detail.value)}
        />
      </div>

      <IonTextarea
        className="pc-field"
        label="Observações"
        labelPlacement="stacked"
        fill="outline"
        autoGrow
        rows={4}
        placeholder="Algum cuidado ou informação importante?"
        value={form.notes}
        onIonInput={(event) => change('notes', event.detail.value)}
      />

      <p className="form-note">* Campos obrigatórios</p>

      <IonButton
        className="submit-button"
        type="submit"
        expand="block"
        disabled={saving || loadingPets}
        aria-busy={saving}
      >
        {saving ? (
          <IonSpinner slot="start" name="crescent" aria-hidden="true" />
        ) : (
          <IonIcon slot="start" icon={saveOutline} aria-hidden="true" />
        )}
        {id ? 'Salvar alterações' : 'Salvar compromisso'}
      </IonButton>
      <IonButton fill="clear" expand="block" onClick={leave} disabled={saving}>
        Cancelar
      </IonButton>
    </form>
  );
}
