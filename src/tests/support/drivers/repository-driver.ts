import { pool } from "@/database/db";
import { Appointment, Pet, Session, User } from "@/entities";
import { PostgresAppointmentRepository } from "@/repositories/appointments/postgres-appointment-repository";
import { PostgresPetRepository } from "@/repositories/pets/postgres-pet-repository";
import { PostgresSessionRepository } from "@/repositories/sessions/postgres-session-repository";
import { PostgresUserRepository } from "@/repositories/users/postgres-user-repository";

export class RepositoryDriver {
  readonly users = new PostgresUserRepository(pool);
  readonly sessions = new PostgresSessionRepository(pool);
  readonly pets = new PostgresPetRepository(pool);
  readonly appointments = new PostgresAppointmentRepository(pool);

  async createUser(name: string, email = `${name.toLowerCase()}@petcare.com`) {
    const user = new User({ name, email, passwordHash: "salt:hash" });
    await this.users.create(user);
    return user;
  }

  async createSession(user: User, token: string, createdAt?: Date) {
    const session = new Session(token, user.id, createdAt);
    await this.sessions.create(session);
    return session;
  }

  async createPet(owner: User, name: string, vaccine = "") {
    const pet = new Pet({ ownerId: owner.id, name, type: "Gato", breed: "SRD", age: "2", weight: "3", vaccine });
    await this.pets.create(pet);
    return pet;
  }

  async createAppointment(pet: Pet, date: string, time: string, title = "Consulta") {
    const appointment = new Appointment({ petId: pet.id, petName: pet.name, title, category: "Saúde", date, time });
    await this.appointments.create(appointment);
    return appointment;
  }

  query(sql: string, params: unknown[] = []) {
    return pool.query(sql, params);
  }
}
