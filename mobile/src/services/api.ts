import { Capacitor } from '@capacitor/core';

import type { Appointment, AppointmentInput, Pet, PetInput, User } from '../types';

import { translate } from './translate';

const DEFAULT_ERROR = 'Não foi possível concluir a operação.';

// Vazio no navegador: o Vite encaminha /api para o servidor do PetCare.
// No app Android, VITE_API_URL aponta para o PetCare publicado.
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : DEFAULT_ERROR;
}

let unauthorizedHandler: () => void = () => undefined;

/** Chamado quando a sessão expira (401 fora das rotas de login). */
export function onUnauthorized(handler: () => void): void {
  unauthorizedHandler = handler;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!API_URL && Capacitor.isNativePlatform()) {
    throw new ApiError('O app não sabe o endereço do PetCare. Defina VITE_API_URL e gere o app de novo.', 0);
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new ApiError('Não foi possível conectar. Verifique sua internet e tente de novo.', 0);
  }

  if (!response.ok) {
    let message = DEFAULT_ERROR;

    try {
      const data = await response.json();
      if (data.message) message = translate(data.message);
    } catch {
      // Resposta sem JSON.
    }

    if (response.status === 401 && !path.startsWith('/api/auth/')) unauthorizedHandler();
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return null as T;

  return response.json();
}

export const api = {
  register: async (name: string, email: string, password: string): Promise<{ message: string; user: User }> => {
    const result = await request<{ message: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    return { ...result, message: translate(result.message) };
  },

  login: (email: string, password: string): Promise<User> =>
    request<User>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: (): Promise<null> => request<null>('/api/auth/logout', { method: 'POST' }),

  getPets: (): Promise<Pet[]> => request<Pet[]>('/api/pets'),

  createPet: (data: PetInput): Promise<Pet> =>
    request<Pet>('/api/pets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  setPetPhoto: (id: string, photo: string): Promise<Pet> =>
    request<Pet>(`/api/pets/photo?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ photo }),
    }),

  removePetPhoto: (id: string): Promise<Pet> =>
    request<Pet>(`/api/pets/photo?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getAppointments: (): Promise<Appointment[]> => request<Appointment[]>('/api/appointments'),

  createAppointment: (data: AppointmentInput): Promise<Appointment> =>
    request<Appointment>('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateAppointment: (id: string, data: Partial<AppointmentInput>): Promise<Appointment> =>
    request<Appointment>(`/api/appointments?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  deleteAppointment: (id: string): Promise<null> =>
    request<null>(`/api/appointments?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
