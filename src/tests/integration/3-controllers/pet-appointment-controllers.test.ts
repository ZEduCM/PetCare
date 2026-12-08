import { beforeEach, describe, expect, test } from "vitest";
import type { Pet } from "@/entities";
import { messages } from "@/messages";
import { ControllerDriver } from "@/tests/support/drivers/controller-driver";
import { ValidationError } from "@/validators/validation-error";

let driver: ControllerDriver;

beforeEach(async () => {
  driver = new ControllerDriver();
  await driver.signIn();
});

describe("Controllers de pets e compromissos ↔ casos de uso ↔ repositórios", { tags: ["RF-02", "RF-03", "RF-05"] }, () => {
  test("percorre o ciclo de vida do compromisso com uma sessão real", async () => {
    const created = await driver.createPet({ name: "Thor", type: "Cachorro", breed: "Labrador", age: "3", weight: "12" });
    const pet = created.body as Pet;

    const appointment = await driver.createAppointment({
      petId: pet.id,
      title: "Banho do Thor",
      category: "Higiene",
      date: "2026-11-20",
      time: "10:30",
    });
    const id = (appointment.body as { id: string }).id;

    const updated = await driver.updateAppointment(id, { completed: true });
    expect(updated.statusCode).toBe(200);

    const list = await driver.listAppointments();
    expect(JSON.parse(JSON.stringify(list.body))).toEqual([
      expect.objectContaining({ id, pet: "Thor", completed: true }),
    ]);

    expect(await driver.deleteAppointment(id)).toEqual({ statusCode: 204 });
  });

  test("deixa os erros de validação chegarem ao adaptador HTTP", async () => {
    await expect(driver.createPet({ name: "Thor" })).rejects.toThrow(new ValidationError(messages.requiredFields));
  });
});
