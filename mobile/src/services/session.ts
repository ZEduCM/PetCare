import { useSyncExternalStore } from 'react';

import type { User } from '../types';

import { api, onUnauthorized } from './api';
import { resetStore } from './store';

// O servidor guarda a sessão num cookie httpOnly; aqui fica só o nome do
// usuário, para saber se o app abre no login ou no painel.
const KEY = 'petcare_user';

let userName = localStorage.getItem(KEY);
const listeners = new Set<() => void>();

function setUserName(name: string | null) {
  userName = name;
  if (name) localStorage.setItem(KEY, name);
  else localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getUserName(): string | null {
  return userName;
}

export function useUserName(): string | null {
  return useSyncExternalStore(subscribe, getUserName, getUserName);
}

export async function login(email: string, password: string): Promise<User> {
  const user = await api.login(email, password);
  resetStore();
  setUserName(user.name);
  return user;
}

/** Esquece a sessão no aparelho, sem chamar a API. */
export function endSession(): void {
  resetStore();
  setUserName(null);
}

export async function logout(): Promise<void> {
  try {
    await api.logout();
  } catch {
    // Sem rede o app sai mesmo assim; o próximo login troca o cookie.
  } finally {
    endSession();
  }
}

onUnauthorized(endSession);
