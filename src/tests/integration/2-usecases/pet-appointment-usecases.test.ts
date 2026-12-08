import { beforeEach, describe, expect, test } from "vitest";
import type { User } from "@/entities";
import { UseCaseDriver } from "@/tests/support/drivers/usecase-driver";
import { NotFoundError } from "@/usecases/errors";
import { ValidationError } from "@/validators/validation-error";

const driver = new UseCaseDriver();

const petData = { name: "Thor", type: "Cachorro", breed: "Labrador", age: "3", weight: "12" };
const details = { title: "Banho do Thor", category: "Higiene", date: "2026-11-20", time: "10:30" };

let ana: User;
let bia: User;

beforeEach(async () => {
  ana = await driver.createUser("Ana");
  bia = await driver.createUser("Bia");
});

describe("CreatePet + ListPets + GetPet + PostgresPetRepository", { tags: ["RF-02", "RF-09"] }, () => {
  test("grava o pet e o lê de volta só para o dono", async () => {
    const thor = await driver.createPet(ana.id, petData);

    expect((await driver.listPets(ana.id)).map((pet) => pet.id)).toEqual([thor.id]);
    expect((await driver.getPet(ana.id, thor.id))?.toJSON()).toEqual(thor.toJSON());
    expect(await driver.getPet(bia.id, thor.id)).toBeNull();
  });

  test("não grava nada quando a entidade recusa os dados", async () => {
    await expect(driver.createPet(ana.id, { ...petData, breed: " " })).rejects.toThrow(ValidationError);

    expect(await driver.listPets(ana.id)).toEqual([]);
  });
});

describe("Casos de uso de compromisso + repositórios Postgres", { tags: ["RF-03", "RF-09"] }, () => {
  test("cria, altera e exclui um compromisso do pet do usuário", async () => {
    const thor = await driver.createPet(ana.id, petData);
    const luna = await driver.createPet(ana.id, { ...petData, name: "Luna", type: "Gato" });

    const appointment = await driver.createAppointment(ana.id, { ...details, petId: thor.id });
    await driver.updateAppointment(ana.id, appointment.id, { petId: luna.id, completed: true });

    const [stored] = await driver.listAppointments(ana.id);
    expect(stored.toJSON()).toMatchObject({ petId: luna.id, pet: "Luna", completed: true, title: details.title });

    await driver.deleteAppointment(ana.id, appointment.id);
    expect(await driver.listAppointments(ana.id)).toEqual([]);
  });

  test("recusa pets e compromissos de outro usuário", async () => {
    const thor = await driver.createPet(ana.id, petData);
    const appointment = await driver.createAppointment(ana.id, { ...details, petId: thor.id });

    await expect(driver.createAppointment(bia.id, { ...details, petId: thor.id })).rejects.toThrow(NotFoundError);
    await expect(driver.updateAppointment(bia.id, appointment.id, { title: "Changed" })).rejects.toThrow(NotFoundError);
    await expect(driver.deleteAppointment(bia.id, appointment.id)).rejects.toThrow(NotFoundError);

    expect((await driver.listAppointments(ana.id))[0].title).toBe(details.title);
  });
});
