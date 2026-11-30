import {
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
  useIonRouter,
} from '@ionic/react';
import { add } from 'ionicons/icons';
import { useMemo, useState } from 'react';

import AppointmentDetails from '../components/AppointmentDetails';
import { SlidingAppointmentItem } from '../components/AppointmentItem';
import { ErrorBanner, Loading, Placeholder } from '../components/Feedback';
import { useAppointmentActions } from '../hooks/useAppointmentActions';
import { CATEGORIES, sortByDateTime } from '../lib/format';
import { refresh, usePetCareData } from '../services/store';
import type { Appointment } from '../types';

const FILTERS = ['Todos', ...CATEGORIES];

export default function Agenda(): React.JSX.Element {
  const router = useIonRouter();
  const { appointments, loaded, fetching, retrying, error } = usePetCareData();
  const loading = fetching && !loaded;
  // Tentando de novo sem nada carregado: o cartão de carregamento basta.
  const waiting = retrying && !loaded;
  const { pendingId, toggleComplete, askDelete } = useAppointmentActions();
  const [filter, setFilter] = useState('Todos');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => sortByDateTime(filter === 'Todos' ? appointments : appointments.filter((item) => item.category === filter)),
    [appointments, filter],
  );

  function edit(item: Appointment) {
    setSelectedId(null);
    router.push(`/tabs/agenda/${item.id}/editar`);
  }

  function remove(item: Appointment) {
    setSelectedId(null);
    askDelete(item);
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Agenda</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSegment
            scrollable
            value={filter}
            onIonChange={(event) => setFilter(String(event.detail.value))}
            aria-label="Filtrar compromissos"
          >
            {FILTERS.map((option) => (
              <IonSegmentButton key={option} className="filter-button" value={option}>
                <IonLabel>{option}</IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>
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
          <h1>Compromissos</h1>
          <p>Organize a rotina dos seus pets.</p>
        </section>

        <ErrorBanner message={error} retrying={retrying} onRetry={refresh} />

        {waiting ? null : loading ? (
          <Placeholder>
            <Loading label="Carregando compromissos" />
          </Placeholder>
        ) : filtered.length === 0 ? (
          <Placeholder>
            {error ? 'Não foi possível carregar os compromissos.' : 'Nenhum compromisso encontrado para este filtro.'}
          </Placeholder>
        ) : (
          <>
            <IonList className="pc-list">
              {filtered.map((item) => (
                <SlidingAppointmentItem
                  key={item.id}
                  appointment={item}
                  onView={(appointment) => setSelectedId(appointment.id)}
                  onComplete={toggleComplete}
                  onEdit={edit}
                  onDelete={askDelete}
                  pending={pendingId === item.id}
                />
              ))}
            </IonList>
            <p className="swipe-hint">Toque para ver detalhes ou deslize para concluir, editar e excluir.</p>
          </>
        )}

        <IonFab slot="fixed" vertical="bottom" horizontal="end">
          <IonFabButton routerLink="/tabs/agenda/novo" aria-label="Novo compromisso">
            <IonIcon icon={add} aria-hidden="true" />
          </IonFabButton>
        </IonFab>

        <AppointmentDetails
          appointment={appointments.find((item) => item.id === selectedId)}
          onClose={() => setSelectedId(null)}
          onComplete={toggleComplete}
          onEdit={edit}
          onDelete={remove}
          pending={pendingId !== null && pendingId === selectedId}
        />
      </IonContent>
    </IonPage>
  );
}
