import { describe, expect, test } from 'vitest';

import type { Appointment, Pet } from '../types';

import { formatAge, formatDate, formatWeight, petIcon, sortByDateTime, summaryItems, upcoming } from './format';

function appointment(overrides: Partial<Appointment>): Appointment {
  return {
    id: crypto.randomUUID(),
    petId: 'pet-1',
    pet: 'Thor',
    title: 'Banho do Thor',
    category: 'Higiene',
    date: '2026-12-01',
    time: '10:00',
    notes: '',
    completed: false,
    ...overrides,
  };
}

function pet(overrides: Partial<Pet>): Pet {
  return {
    id: crypto.randomUUID(),
    name: 'Thor',
    type: 'Cachorro',
    breed: 'Golden Retriever',
    age: '4',
    weight: '12',
    vaccine: '',
    icon: '🐾',
    description: '',
    photoUrl: '',
    ...overrides,
  };
}

describe('formatDate', () => {
  test('shows an ISO date in Brazilian format', () => {
    expect(formatDate('2026-03-09')).toBe('09/03/2026');
  });

  test('returns an empty string for an empty date', () => {
    expect(formatDate('')).toBe('');
  });
});

describe('formatAge and formatWeight', () => {
  test('pluralizes the age', () => {
    expect(formatAge('1')).toBe('1 ano');
    expect(formatAge('4')).toBe('4 anos');
  });

  test('shows the weight with a decimal comma and unit', () => {
    expect(formatWeight('4.2')).toBe('4,2 kg');
  });
});

describe('petIcon', () => {
  test('uses the icon of the pet type', () => {
    expect(petIcon(pet({ type: 'Gato' }))).toBe('🐱');
  });

  test('falls back to the stored icon for other types', () => {
    expect(petIcon(pet({ type: 'Outro', icon: '🐰' }))).toBe('🐰');
  });
});

describe('sortByDateTime', () => {
  test('orders by date and then by time without changing the input', () => {
    const late = appointment({ date: '2026-12-02', time: '08:00' });
    const evening = appointment({ date: '2026-12-01', time: '19:00' });
    const morning = appointment({ date: '2026-12-01', time: '07:30' });
    const input = [late, evening, morning];

    expect(sortByDateTime(input)).toEqual([morning, evening, late]);
    expect(input).toEqual([late, evening, morning]);
  });
});

describe('upcoming', () => {
  test('returns the first pending appointments in order', () => {
    const done = appointment({ date: '2026-11-01', completed: true });
    const first = appointment({ date: '2026-11-02' });
    const second = appointment({ date: '2026-11-03' });
    const third = appointment({ date: '2026-11-04' });

    expect(upcoming([third, done, second, first], 2)).toEqual([first, second]);
  });
});

describe('summaryItems', () => {
  test('counts pets and appointments per category, hiding empty ones', () => {
    const items = summaryItems(
      [pet({}), pet({ name: 'Mimi' })],
      [appointment({ category: 'Saúde' }), appointment({ category: 'Saúde' }), appointment({ category: 'Rotina' })],
    );

    expect(items.map(({ label, count }) => [label, count])).toEqual([
      ['Pets cadastrados', 2],
      ['Rotina', 1],
      ['Saúde', 2],
    ]);
  });
});
