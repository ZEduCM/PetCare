import type { Appointment, Pet } from '../types';

export const CATEGORIES = ['Alimentação', 'Rotina', 'Higiene', 'Saúde'] as const;

export const PET_TYPES = ['Cachorro', 'Gato', 'Ave', 'Outro'] as const;

export const categoryIcon: Record<string, string> = {
  Alimentação: '🍽️',
  Rotina: '🌙',
  Higiene: '🛁',
  Saúde: '💉',
};

const typeIcon: Record<string, string> = {
  Cachorro: '🐶',
  Gato: '🐱',
  Ave: '🦜',
};

/** Emoji do tipo de pet (cachorro, gato, ave) ou o padrão. */
export function typeEmoji(type: string, fallback = '🐾'): string {
  return typeIcon[type] ?? fallback;
}

export function petIcon(pet: Pet): string {
  return typeEmoji(pet.type, pet.icon || '🐾');
}

export function formatDate(value: string): string {
  if (!value) return '';
  return new Date(`${value}T12:00:00`).toLocaleDateString('pt-BR');
}

export function formatAge(age: string): string {
  return `${age} ${age === '1' ? 'ano' : 'anos'}`;
}

export function formatWeight(weight: string): string {
  return `${weight.replace('.', ',')} kg`;
}

function byDateTime(a: Appointment, b: Appointment) {
  return a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '');
}

export function sortByDateTime(appointments: Appointment[]): Appointment[] {
  return [...appointments].sort(byDateTime);
}

export function upcoming(appointments: Appointment[], limit: number): Appointment[] {
  return sortByDateTime(appointments.filter((item) => !item.completed)).slice(0, limit);
}

export interface SummaryItem {
  icon: string;
  label: string;
  count: number;
  /** Categoria dos compromissos; ausente no cartão de pets. */
  category?: string;
}

const summaryCategories = [
  { icon: '🍽️', label: 'Refeições', category: 'Alimentação' },
  { icon: '📅', label: 'Rotina', category: 'Rotina' },
  { icon: '🛁', label: 'Banhos e higiene', category: 'Higiene' },
  { icon: '💉', label: 'Saúde', category: 'Saúde' },
];

export function summaryItems(pets: Pet[], appointments: Appointment[]): SummaryItem[] {
  return [
    { icon: '🐾', label: 'Pets cadastrados', count: pets.length },
    ...summaryCategories.map((item) => ({
      ...item,
      count: appointments.filter((appointment) => appointment.category === item.category).length,
    })),
  ].filter((item) => item.count > 0);
}
