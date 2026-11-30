import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonPage,
  IonRouterLink,
  IonSpinner,
  useIonRouter,
} from '@ionic/react';
import { eyeOffOutline, eyeOutline, paw } from 'ionicons/icons';
import { useState, type FormEvent } from 'react';

import { validateLogin } from '../lib/validation';
import { errorMessage } from '../services/api';
import { login } from '../services/session';

export default function Login(): React.JSX.Element {
  const router = useIonRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const invalid = validateLogin(email, password);
    setError(invalid);
    if (invalid) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      setPassword('');
      router.navigateRoot('/tabs/inicio');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <IonPage>
      <IonContent className="auth-content">
        <main className="auth-wrap">
          <section className="auth-card" aria-labelledby="login-title">
            <div className="auth-logo" aria-hidden="true">
              <IonIcon icon={paw} />
            </div>

            <p className="eyebrow">CUIDAR FICOU MAIS FÁCIL</p>
            <h1 id="login-title">Bem-vindo ao PetCare</h1>
            <p className="muted">Organize a rotina e os cuidados dos seus pets.</p>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <IonInput
                className="pc-field"
                label="E-mail"
                labelPlacement="stacked"
                fill="outline"
                type="email"
                inputmode="email"
                autocomplete="email"
                placeholder="Digite seu e-mail"
                value={email}
                onIonInput={(event) => setEmail(event.detail.value ?? '')}
              />

              <IonInput
                className="pc-field"
                label="Senha"
                labelPlacement="stacked"
                fill="outline"
                type={showPassword ? 'text' : 'password'}
                autocomplete="current-password"
                placeholder="Digite sua senha"
                value={password}
                onIonInput={(event) => setPassword(event.detail.value ?? '')}
              >
                <IonButton
                  slot="end"
                  fill="clear"
                  color="medium"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  <IonIcon slot="icon-only" icon={showPassword ? eyeOffOutline : eyeOutline} aria-hidden="true" />
                </IonButton>
              </IonInput>

              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}

              <IonButton className="submit-button" type="submit" expand="block" disabled={loading} aria-busy={loading}>
                {loading && <IonSpinner slot="start" name="crescent" aria-hidden="true" />}
                Entrar
              </IonButton>
            </form>

            <p className="demo-hint">Conta de demonstração: demo@petcare.com · senha petcare123</p>

            <p className="auth-footer">
              Ainda não possui uma conta? <IonRouterLink routerLink="/cadastro">Cadastre-se</IonRouterLink>
            </p>
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
}
