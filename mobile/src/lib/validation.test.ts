import { describe, expect, test } from 'vitest';

import { validateAppointment, validateLogin, validatePet, validateRegister } from './validation';

describe('validateLogin', () => {
  test('asks for email and password', () => {
    expect(validateLogin(' ', 'secret')).toBe('Informe e-mail e senha para continuar.');
  });

  test('accepts filled credentials', () => {
    expect(validateLogin('demo@petcare.com', 'petcare123')).toBe('');
  });
});

describe('validateRegister', () => {
  const valid = { name: 'Ana', email: 'ana@petcare.com', password: '12345678', confirmPassword: '12345678' };

  test('accepts a valid form', () => {
    expect(validateRegister(valid)).toBe('');
  });

  test.each([
    [{ name: '' }, 'Preencha todos os campos.'],
    [{ email: 'ana' }, 'Informe um e-mail válido.'],
    [{ password: '123', confirmPassword: '123' }, 'A senha deve ter pelo menos 8 caracteres.'],
    [{ confirmPassword: '87654321' }, 'As senhas não coincidem.'],
  ])('rejects %o', (changes, message) => {
    expect(validateRegister({ ...valid, ...changes })).toBe(message);
  });
});

describe('validateAppointment', () => {
  const valid = { title: 'Banho', petId: 'p1', category: 'Higiene', date: '2026-12-01', time: '10:00', notes: '' };

  test('accepts a valid form', () => {
    expect(validateAppointment(valid)).toEqual({});
  });

  test('flags every missing required field', () => {
    expect(validateAppointment({ title: '', petId: '', category: '', date: '', time: '', notes: '' })).toEqual({
      title: 'Informe o nome do compromisso.',
      petId: 'Selecione um pet.',
      category: 'Selecione uma categoria.',
      date: 'Informe a data.',
      time: 'Informe o horário.',
    });
  });

  test('requires at least 3 characters in the title', () => {
    expect(validateAppointment({ ...valid, title: ' ab ' })).toEqual({ title: 'Use pelo menos 3 caracteres.' });
  });
});

describe('validatePet', () => {
  const valid = {
    name: 'Thor',
    type: 'Cachorro',
    breed: 'SRD',
    age: '4',
    weight: '12.5',
    vaccine: '',
    description: '',
  };

  test('accepts a valid form', () => {
    expect(validatePet(valid)).toEqual({});
  });

  test('flags missing required fields', () => {
    expect(validatePet({ ...valid, name: ' ', breed: '', age: '', weight: '' })).toEqual({
      name: 'Informe o nome do pet.',
      breed: 'Informe a raça.',
      age: 'Informe a idade.',
      weight: 'Informe o peso.',
    });
  });

  test('checks age and weight ranges', () => {
    expect(validatePet({ ...valid, age: '2.5', weight: '0' })).toEqual({
      age: 'A idade deve ser um número inteiro de 0 a 100.',
      weight: 'O peso deve ser um número de 0,1 a 1000.',
    });
  });

  test('accepts a weight typed with a decimal comma', () => {
    expect(validatePet({ ...valid, weight: '4,2' })).toEqual({});
  });
});
