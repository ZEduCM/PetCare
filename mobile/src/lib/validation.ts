import type { AppointmentInput } from '../types';

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLogin(email: string, password: string): string {
  return !email.trim() || !password.trim() ? 'Informe e-mail e senha para continuar.' : '';
}

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export function validateRegister({ name, email, password, confirmPassword }: RegisterForm): string {
  if (!name.trim() || !email.trim() || !password || !confirmPassword) return 'Preencha todos os campos.';
  if (!EMAIL.test(email.trim())) return 'Informe um e-mail válido.';
  if (password.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
  if (password !== confirmPassword) return 'As senhas não coincidem.';
  return '';
}

export function validateAppointment(form: AppointmentInput): FieldErrors<AppointmentInput> {
  const errors: FieldErrors<AppointmentInput> = {};
  const title = form.title.trim();

  if (!title) errors.title = 'Informe o nome do compromisso.';
  else if (title.length < 3) errors.title = 'Use pelo menos 3 caracteres.';
  if (!form.petId) errors.petId = 'Selecione um pet.';
  if (!form.category) errors.category = 'Selecione uma categoria.';
  if (!form.date) errors.date = 'Informe a data.';
  if (!form.time) errors.time = 'Informe o horário.';

  return errors;
}

export interface PetForm {
  name: string;
  type: string;
  breed: string;
  age: string;
  weight: string;
  vaccine: string;
  description: string;
}

/** Converte "4,2" em "4.2", o formato que a API aceita. */
export function normalizeWeight(weight: string): string {
  return weight.trim().replace(',', '.');
}

export function validatePet(form: PetForm): FieldErrors<PetForm> {
  const errors: FieldErrors<PetForm> = {};
  const age = form.age.trim();
  const weight = normalizeWeight(form.weight);

  if (!form.name.trim()) errors.name = 'Informe o nome do pet.';
  if (!form.breed.trim()) errors.breed = 'Informe a raça.';

  if (!age) errors.age = 'Informe a idade.';
  else if (!/^\d+$/.test(age) || Number(age) > 100) errors.age = 'A idade deve ser um número inteiro de 0 a 100.';

  if (!weight) errors.weight = 'Informe o peso.';
  else if (!(Number(weight) >= 0.1 && Number(weight) <= 1000))
    errors.weight = 'O peso deve ser um número de 0,1 a 1000.';

  return errors;
}
