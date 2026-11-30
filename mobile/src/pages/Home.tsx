import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  useIonAlert,
} from '@ionic/react';
import { logOutOutline, paw } from 'ionicons/icons';
import { useState } from 'react';

import AppointmentDetails from '../components/AppointmentDetails';
import { AppointmentItem } from '../components/AppointmentItem';
import { ErrorBanner, Loading, Placeholder } from '../components/Feedback';
import SheetModal from '../components/SheetModal';
import { useAppointmentActions } from '../hooks/useAppointmentActions';
import { formatDate, sortByDateTime, summaryItems, upcoming, type SummaryItem } from '../lib/format';
import { logout, useUserName } from '../services/session';
import { refresh, usePetCareData } from '../services/store';

export default function Home(): React.JSX.Element {
  const userName = useUserName();
  const [presentAlert] = useIonAlert();
  const { pets, appointments, loaded, fetching, retrying, error } = usePetCareData();
  const loading = fetching && !loaded;
  // Tentando de novo sem nada carregado: o cartão de carregamento basta.
  const waiting = retrying && !loaded;
  const { pendingId, toggleComplete } = useAppointmentActions();

  const [summary, setSummary] = useState<SummaryItem | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = summaryItems(pets, appointments);
  const next = upcoming(appointments, 3);
  const firstName = userName?.split(' ')[0];

  function confirmLogout() {
    presentAlert({
      header: 'Sair do PetCare',
      message: 'Deseja encerrar a sessão neste aparelho?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Sair', role: 'confirm', handler: () => void logout() },
      ],
    });
  }

  function openSummary(item: SummaryItem) {
    setSummary(item);
    setSummaryOpen(true);
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>
            <span className="brand-title">
              <span className="brand-badge" aria-hidden="true">
                <IonIcon icon={paw} />
              </span>
              PetCare
            </span>
          </IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={confirmLogout} aria-label="Sair">
              <IonIcon slot="icon-only" icon={logOutOutline} aria-hidden="true" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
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
          {firstName && <p className="eyebrow">OLÁ, {firstName.toUpperCase()}</p>}
          <h1>Meu painel</h1>
          <p>Acompanhe seus pets e organize os compromissos.</p>
        </section>

        <ErrorBanner message={error} retrying={retrying} onRetry={refresh} />

        <section aria-label="Resumo">
          {waiting ? null : loading ? (
            <Placeholder>
              <Loading label="Carregando resumo" />
            </Placeholder>
          ) : items.length === 0 ? (
            <Placeholder>
              {error ? 'Não foi possível carregar o resumo.' : 'Cadastre seu primeiro pet na aba Pets.'}
            </Placeholder>
          ) : (
            <div className="summary-grid">
              {items.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="summary-card"
                  onClick={() => openSummary(item)}
                  aria-label={`${item.label}: ${item.count}. Ver detalhes`}
                >
                  <span className="summary-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>
                    <strong>{item.count}</strong>
                    <span>{item.label}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="section" aria-labelledby="next-title">
          <div className="section-heading">
            <div>
              <h2 id="next-title">Próximos compromissos</h2>
              <p>O que vem por aí na rotina dos seus pets.</p>
            </div>
          </div>

          {waiting ? null : loading ? (
            <Placeholder>
              <Loading label="Carregando compromissos" />
            </Placeholder>
          ) : next.length === 0 ? (
            <Placeholder>
              {error ? 'Não foi possível carregar os compromissos.' : 'Nenhum compromisso pendente.'}
            </Placeholder>
          ) : (
            <IonList className="pc-list">
              {next.map((item) => (
                <AppointmentItem
                  key={item.id}
                  appointment={item}
                  onView={(appointment) => setSelectedId(appointment.id)}
                  pending={pendingId === item.id}
                />
              ))}
            </IonList>
          )}
        </section>

        <AppointmentDetails
          appointment={appointments.find((item) => item.id === selectedId)}
          onClose={() => setSelectedId(null)}
          onComplete={toggleComplete}
          pending={pendingId !== null && pendingId === selectedId}
        />

        <SheetModal isOpen={summaryOpen} title={summary?.label ?? 'Resumo'} onClose={() => setSummaryOpen(false)}>
          <div className="stack">
            {summary && !summary.category
              ? pets.map((pet) => (
                  <div key={pet.id} className="summary-entry">
                    <strong>{pet.name}</strong>
                    <p>
                      {pet.type} · {pet.breed}
                    </p>
                  </div>
                ))
              : sortByDateTime(appointments.filter((item) => item.category === summary?.category)).map((item) => (
                  <div key={item.id} className="summary-entry">
                    <strong>{item.title}</strong>
                    <p>Animal: {item.pet}</p>
                    <p>
                      Data: {formatDate(item.date)} · Horário: {item.time || 'Não informado'}
                    </p>
                    <p>Situação: {item.completed ? 'Concluído' : 'Pendente'}</p>
                  </div>
                ))}
          </div>
        </SheetModal>
      </IonContent>
    </IonPage>
  );
}
