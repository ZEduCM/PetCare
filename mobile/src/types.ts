// Mesmos formatos JSON que a API do PetCare devolve.

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Pet {
  id: string;
  name: string;
  type: string;
  breed: string;
  age: string;
  weight: string;
  vaccine: string;
  icon: string;
  description: string;
  /** URL pública da foto ('' quando o pet não tem foto). */
  photoUrl: string;
}

export interface Appointment {
  id: string;
  petId: string;
  pet: string;
  title: string;
  category: string;
  date: string;
  time: string;
  notes: string;
  completed: boolean;
}

export type AppointmentInput = Omit<Appointment, 'id' | 'pet' | 'completed'> & {
  completed?: boolean;
};

export type PetInput = Omit<Pet, 'id' | 'vaccine' | 'photoUrl'> & {
  vaccine?: string;
};
