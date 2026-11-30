import { IonApp, IonRouterOutlet, setupIonicReact, useIonRouter } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { useEffect } from 'react';
import { Navigate, Route, useLocation } from 'react-router-dom';

import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import Tabs from './pages/Tabs';
import { useUserName } from './services/session';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/display.css';

/* Mesma fonte da versão web */
import '@fontsource-variable/nunito';

/* Tema do PetCare (só modo claro, como na versão web) */
import './theme/variables.css';
import './theme/app.css';

setupIonicReact();

/** Leva para o login quando não há sessão (logout ou sessão expirada). */
function SessionGate() {
  const userName = useUserName();
  const router = useIonRouter();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!userName && pathname.startsWith('/tabs')) router.navigateRoot('/login');
  }, [userName, pathname, router]);

  return null;
}

function Home() {
  const userName = useUserName();
  return <Navigate to={userName ? '/tabs/inicio' : '/login'} replace />;
}

const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <SessionGate />
      <IonRouterOutlet>
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route path="/tabs/*" element={<Tabs />} />
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;
