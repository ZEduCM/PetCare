import type {
  Appointment,
  AppointmentInput,
  Pet,
  User,
} from "@/types";
import { translate } from "./translate";

const DEFAULT_ERROR = "Não foi possível concluir a operação.";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function errorMessage(err: unknown) {
  return err instanceof Error ? err.message : DEFAULT_ERROR;
}

async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new ApiError(
      "Não foi possível conectar. Verifique sua internet e tente de novo.",
      0,
    );
  }

  if (!response.ok) {
    let message = DEFAULT_ERROR;

    try {
      const data = await response.json();
      message = data.message ? translate(data.message) : message;
    } catch {
      // Resposta sem JSON.
    }

    throw new ApiError(message, response.status);
  }

  if (response.status === 204) return null as T;

  return response.json();
}

export type PetInput = Omit<Pet, "id" | "vaccine" | "photoUrl"> & {
  vaccine?: string;
};

export const api = {
  register: async (name: string, email: string, password: string) => {
    const result = await request<{ message: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    return { ...result, message: translate(result.message) };
  },

  login: (email: string, password: string) =>
    request<User>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    request<null>("/api/auth/logout", {
      method: "POST",
    }),

  getPets: () =>
    request<Pet[]>("/api/pets"),

  createPet: (data: PetInput) =>
    request<Pet>("/api/pets", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getAppointments: () =>
    request<Appointment[]>("/api/appointments"),

  createAppointment: (data: AppointmentInput) =>
    request<Appointment>("/api/appointments", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateAppointment: (
    id: string,
    data: Partial<AppointmentInput>,
  ) =>
    request<Appointment>(`/api/appointments?id=${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteAppointment: (id: string) =>
    request<null>(`/api/appointments?id=${id}`, {
      method: "DELETE",
    }),
};