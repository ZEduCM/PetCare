import { useEffect, useSyncExternalStore } from 'react';

import type { Appointment, AppointmentInput, Pet, PetInput } from '../types';

import { api, errorMessage } from './api';

export interface StoreState {
  loaded: boolean;
  fetching: boolean;
  /** Nova tentativa depois de um erro (mostra o cartão "Tentando conectar…"). */
  retrying: boolean;
  error: string;
  pets: Pet[];
  appointments: Appointment[];
}

const initialState: StoreState = {
  loaded: false,
  fetching: false,
  retrying: false,
  error: '',
  pets: [],
  appointments: [],
};

let state = initialState;
let inFlight: Promise<void> | null = null;
let session = 0;
let writes = 0;
const listeners = new Set<() => void>();

function setState(changes: Partial<StoreState>) {
  state = { ...state, ...changes };
  listeners.forEach((listener) => listener());
}

function write(changes: Partial<StoreState>) {
  writes += 1;
  setState(changes);
}

export function getState(): StoreState {
  return state;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return (): void => {
    listeners.delete(listener);
  };
}

export function resetStore(): void {
  session += 1;
  inFlight = null;
  setState(initialState);
}

/** Tempo mínimo do cartão "Tentando conectar…", para ele não piscar. */
export const MIN_RETRY_MS = 700;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function refresh(): Promise<void> {
  if (inFlight) return inFlight;
  const retrying = state.error !== '';
  setState({ fetching: true, retrying, error: '' });
  inFlight = fetchEverything({ session, writes }, retrying).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function fetchEverything(startedAt: { session: number; writes: number }, retrying: boolean) {
  const [result] = await Promise.all([fetchResult(), retrying ? wait(MIN_RETRY_MS) : undefined]);
  if (startedAt.session !== session) return;
  // Uma gravação durante a busca torna a resposta antiga: mantém o estado local.
  if (startedAt.writes !== writes) {
    setState({ fetching: false, retrying: false });
    return;
  }
  setState({ ...result, fetching: false, retrying: false });
}

async function fetchResult(): Promise<Partial<StoreState>> {
  try {
    const [pets, appointments] = await Promise.all([api.getPets(), api.getAppointments()]);
    return { loaded: true, pets, appointments };
  } catch (err) {
    return { error: errorMessage(err) };
  }
}

const byName = (a: Pet, b: Pet) => a.name.localeCompare(b.name);

export async function createPet(data: PetInput): Promise<Pet> {
  const pet = await api.createPet(data);
  write({ pets: [...state.pets, pet].sort(byName) });
  return pet;
}

function replacePet(updated: Pet): Pet {
  write({ pets: state.pets.map((item) => (item.id === updated.id ? updated : item)) });
  return updated;
}

export async function setPetPhoto(id: string, photo: string): Promise<Pet> {
  return replacePet(await api.setPetPhoto(id, photo));
}

export async function removePetPhoto(id: string): Promise<Pet> {
  return replacePet(await api.removePetPhoto(id));
}

export async function createAppointment(data: AppointmentInput): Promise<Appointment> {
  const appointment = await api.createAppointment(data);
  write({ appointments: [...state.appointments, appointment] });
  return appointment;
}

export async function updateAppointment(id: string, changes: Partial<AppointmentInput>): Promise<Appointment> {
  const updated = await api.updateAppointment(id, changes);
  write({
    appointments: state.appointments.map((item) => (item.id === id ? updated : item)),
  });
  return updated;
}

export async function deleteAppointment(id: string): Promise<void> {
  await api.deleteAppointment(id);
  write({
    appointments: state.appointments.filter((item) => item.id !== id),
  });
}

/** Dados do usuário logado; busca na API na primeira vez que a tela monta. */
export function usePetCareData(): StoreState {
  const data = useSyncExternalStore(subscribe, getState, getState);

  useEffect(() => {
    if (!getState().loaded) refresh();
  }, []);

  return data;
}
