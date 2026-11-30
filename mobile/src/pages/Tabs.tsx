import { IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs } from '@ionic/react';
import { calendar, calendarOutline, home, homeOutline, paw, pawOutline } from 'ionicons/icons';
import { Navigate, Route, useLocation } from 'react-router-dom';

import Agenda from './Agenda';
import AppointmentForm from './AppointmentForm';
import Home from './Home';
import PetProfile from './PetProfile';
import Pets from './Pets';

// Cada aba é uma pilha de navegação própria: as rotas filhas usam o prefixo da aba.
export default function Tabs(): React.JSX.Element {
  // A aba atual usa o ícone preenchido; as outras, o contorno.
  const { pathname } = useLocation();
  const icon = (tab: string, filled: string, outline: string) =>
    pathname.startsWith(`/tabs/${tab}`) ? filled : outline;

  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="inicio" element={<Home />} />
        <Route path="pets" element={<Pets />} />
        <Route path="pets/:petId" element={<PetProfile />} />
        <Route path="agenda" element={<Agenda />} />
        <Route path="agenda/novo" element={<AppointmentForm />} />
        <Route path="agenda/:id/editar" element={<AppointmentForm />} />
        <Route index element={<Navigate to="inicio" replace />} />
      </IonRouterOutlet>

      <IonTabBar slot="bottom">
        <IonTabButton tab="inicio" href="/tabs/inicio">
          <IonIcon icon={icon('inicio', home, homeOutline)} aria-hidden="true" />
          <IonLabel>Início</IonLabel>
        </IonTabButton>
        <IonTabButton tab="pets" href="/tabs/pets">
          <IonIcon icon={icon('pets', paw, pawOutline)} aria-hidden="true" />
          <IonLabel>Pets</IonLabel>
        </IonTabButton>
        <IonTabButton tab="agenda" href="/tabs/agenda">
          <IonIcon icon={icon('agenda', calendar, calendarOutline)} aria-hidden="true" />
          <IonLabel>Agenda</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  );
}
