import type { HttpRequest } from "@/controllers/http";
import {
  makeCreateAppointmentController,
  makeDeleteAppointmentController,
  makeListAppointmentsController,
  makeUpdateAppointmentController,
} from "@/main/factories/appointments";
import { makeLoginController, makeLogoutController, makeRegisterController } from "@/main/factories/auth";
import { makeCreatePetController, makeListPetsController } from "@/main/factories/pets";

type Body = Record<string, unknown>;

export const anaCredentials = { email: "ana@petcare.com", password: "petcare123" };

export class ControllerDriver {
  sessionToken?: string;

  register(body: Body) {
    return makeRegisterController().handle(this.request({ body }));
  }

  async login(body: Body) {
    const response = await makeLoginController().handle(this.request({ body }));
    if (response.session) this.sessionToken = response.session.token;
    return response;
  }

  async signIn(credentials = anaCredentials) {
    await this.register({ name: "Ana", ...credentials });
    return this.login(credentials);
  }

  logout() {
    return makeLogoutController().handle(this.request());
  }

  listPets() {
    return makeListPetsController().handle(this.request());
  }

  createPet(body: Body) {
    return makeCreatePetController().handle(this.request({ body }));
  }

  listAppointments() {
    return makeListAppointmentsController().handle(this.request());
  }

  createAppointment(body: Body) {
    return makeCreateAppointmentController().handle(this.request({ body }));
  }

  updateAppointment(id: string, body: Body) {
    return makeUpdateAppointmentController().handle(this.request({ query: { id }, body }));
  }

  deleteAppointment(id: string) {
    return makeDeleteAppointmentController().handle(this.request({ query: { id } }));
  }

  private request(overrides: Partial<HttpRequest> = {}): HttpRequest {
    return { body: {}, query: {}, sessionToken: this.sessionToken, ...overrides };
  }
}
