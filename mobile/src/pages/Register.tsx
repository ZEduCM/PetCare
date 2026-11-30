import { IonButton, IonContent, IonIcon, IonInput, IonPage, IonRouterLink, IonSpinner } from '@ionic/react';
import { paw } from 'ionicons/icons';
import { useState, type FormEvent } from 'react';

import { validateRegister, type RegisterForm } from '../lib/validation';
import { api, errorMessage } from '../services/api';

const emptyForm: RegisterForm = { name: '', email: '', password: '', confirmPassword: '' };

export default function Register(): React.JSX.Element {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  function change(field: keyof RegisterForm, value: string | null | undefined) {
    setForm((current) => ({ ...current, [field]: value ?? '' }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess('');

    const invalid = validateRegister(form);
    setError(invalid);
    if (invalid) return;

    setLoading(true);
    try {
      const result = await api.register(form.name.trim(), form.email.trim().toLowerCase(), form.password);
      setSuccess(result.message);
      setForm(emptyForm);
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
          <section className="auth-card" aria-labelledby="register-title">
            <div className="auth-logo" aria-hidden="true">
              <IonIcon icon={paw} />
            </div>

            <p className="eyebrow">CUIDAR FICOU MAIS FÁCIL</p>
            <h1 id="register-title">Criar conta</h1>
            <p className="muted">Cadastre-se para cuidar melhor dos seus pets.</p>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <IonInput
                className="pc-field"
                label="Nome completo"
                labelPlacement="stacked"
                fill="outline"
                autocomplete="name"
                placeholder="Digite seu nome"
                value={form.name}
                onIonInput={(event) => change('name', event.detail.value)}
              />
              <IonInput
                className="pc-field"
                label="E-mail"
                labelPlacement="stacked"
                fill="outline"
                type="email"
                inputmode="email"
                autocomplete="email"
                placeholder="Digite seu e-mail"
                value={form.email}
                onIonInput={(event) => change('email', event.detail.value)}
              />
              <IonInput
                className="pc-field"
                label="Senha"
                labelPlacement="stacked"
                fill="outline"
                type="password"
                autocomplete="new-password"
                placeholder="Mínimo de 8 caracteres"
                value={form.password}
                onIonInput={(event) => change('password', event.detail.value)}
              />
              <IonInput
                className="pc-field"
                label="Confirmar senha"
                labelPlacement="stacked"
                fill="outline"
                type="password"
                autocomplete="new-password"
                placeholder="Digite a senha novamente"
                value={form.confirmPassword}
                onIonInput={(event) => change('confirmPassword', event.detail.value)}
              />

              {error && (
                <p className="field-error" role="alert">
                  {error}
                </p>
              )}

              {success && (
                <p className="success-message" role="status">
                  {success}{' '}
                  <IonRouterLink routerLink="/login" routerDirection="back">
                    Ir para o login
                  </IonRouterLink>
                </p>
              )}

              <IonButton className="submit-button" type="submit" expand="block" disabled={loading} aria-busy={loading}>
                {loading && <IonSpinner slot="start" name="crescent" aria-hidden="true" />}
                Criar conta
              </IonButton>
            </form>

            <p className="auth-footer">
              Já possui uma conta?{' '}
              <IonRouterLink routerLink="/login" routerDirection="back">
                Entrar
              </IonRouterLink>
            </p>
          </section>
        </main>
      </IonContent>
    </IonPage>
  );
}
