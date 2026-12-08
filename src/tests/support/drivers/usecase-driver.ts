import { pool } from "@/database/db";
import { User } from "@/entities";
import { ScryptPasswordHasher } from "@/lib/password";
import { RandomTokenGenerator } from "@/lib/token";
import { PostgresAppointmentRepository } from "@/repositories/appointments/postgres-appointment-repository";
import { PostgresPetRepository } from "@/repositories/pets/postgres-pet-repository";
import { PostgresSessionRepository } from "@/repositories/sessions/postgres-session-repository";
import { PostgresUserRepository } from "@/repositories/users/postgres-user-repository";
import { CreateAppointment } from "@/usecases/appointments/create-appointment";
import { DeleteAppointment } from "@/usecases/appointments/delete-appointment";
import { ListAppointments } from "@/usecases/appointments/list-appointments";
import { UpdateAppointment } from "@/usecases/appointments/update-appointment";
import { Authenticate } from "@/usecases/auth/authenticate";
import { Login } from "@/usecases/auth/login";
import { Logout } from "@/usecases/auth/logout";
import { RegisterUser, type RegisterUserInput } from "@/usecases/auth/register-user";
import { CreatePet, type CreatePetInput } from "@/usecases/pets/create-pet";
import { GetPet } from "@/usecases/pets/get-pet";
import { ListPets } from "@/usecases/pets/list-pets";

type CreateAppointmentData = Parameters<CreateAppointment["execute"]>[0]["data"];
type UpdateAppointmentData = Parameters<UpdateAppointment["execute"]>[0]["data"];

export class UseCaseDriver {
  readonly hasher = new ScryptPasswordHasher();

  private readonly users = new PostgresUserRepository(pool);
  private readonly sessions = new PostgresSessionRepository(pool);
  private readonly pets = new PostgresPetRepository(pool);
  private readonly appointments = new PostgresAppointmentRepository(pool);

  private readonly registerUser = new RegisterUser(this.users, this.hasher);
  private readonly loginUser = new Login(this.users, this.sessions, this.hasher, new RandomTokenGenerator());
  private readonly authenticateUser = new Authenticate(this.sessions);
  private readonly logoutUser = new Logout(this.sessions);
  private readonly createPetUseCase = new CreatePet(this.pets);
  private readonly listPetsUseCase = new ListPets(this.pets);
  private readonly getPetUseCase = new GetPet(this.pets);
  private readonly createAppointmentUseCase = new CreateAppointment(this.appointments, this.pets);
  private readonly listAppointmentsUseCase = new ListAppointments(this.appointments);
  private readonly updateAppointmentUseCase = new UpdateAppointment(this.appointments, this.pets);
  private readonly deleteAppointmentUseCase = new DeleteAppointment(this.appointments);

  async createUser(name: string) {
    const user = new User({ name, email: `${name.toLowerCase()}@petcare.com`, passwordHash: "salt:hash" });
    await this.users.create(user);
    return user;
  }

  register(input: RegisterUserInput) {
    return this.registerUser.execute(input);
  }

  login(email: string, password: string) {
    return this.loginUser.execute({ email, password });
  }

  authenticate(token: string) {
    return this.authenticateUser.execute({ token });
  }

  logout(token: string) {
    return this.logoutUser.execute({ token });
  }

  createPet(userId: string, data: CreatePetInput["data"]) {
    return this.createPetUseCase.execute({ userId, data });
  }

  listPets(userId: string) {
    return this.listPetsUseCase.execute({ userId });
  }

  getPet(userId: string, id: string) {
    return this.getPetUseCase.execute({ userId, id });
  }

  createAppointment(userId: string, data: CreateAppointmentData) {
    return this.createAppointmentUseCase.execute({ userId, data });
  }

  listAppointments(userId: string) {
    return this.listAppointmentsUseCase.execute({ userId });
  }

  updateAppointment(userId: string, id: string, data: UpdateAppointmentData) {
    return this.updateAppointmentUseCase.execute({ userId, id, data });
  }

  deleteAppointment(userId: string, id: string) {
    return this.deleteAppointmentUseCase.execute({ userId, id });
  }

  query(sql: string, params: unknown[] = []) {
    return pool.query(sql, params);
  }
}
