import { describe, expect, test, vi } from "vitest";
import { ChangePetPhotoController } from "@/controllers/pets/change-pet-photo-controller";
import { RemovePetPhotoController } from "@/controllers/pets/remove-pet-photo-controller";
import { Pet, User } from "@/entities";
import { messages } from "@/messages";
import { passThroughValidator, rejectingValidator } from "@/tests/support/fakes";
import { ValidationError } from "@/validators/validation-error";

const ana = new User({ name: "Ana", email: "ana@petcare.com", passwordHash: "hash" });
const luna = new Pet({ ownerId: ana.id, name: "Luna", type: "Gato", breed: "SRD", age: "2", weight: "3" });
const ids = passThroughValidator<{ id: string }>();

describe("ChangePetPhotoController", { tags: ["RF-02", "RF-05"] }, () => {
  test("repassa o id da query e a foto do corpo", async () => {
    const changePhoto = { execute: vi.fn(async () => luna) };

    const response = await new ChangePetPhotoController(ids, changePhoto).handle({
      body: { photo: "data:image/jpeg;base64,AA==" },
      query: { id: luna.id },
      user: ana,
    });

    expect(changePhoto.execute).toHaveBeenCalledWith({ userId: ana.id, id: luna.id, photo: "data:image/jpeg;base64,AA==" });
    expect(response).toEqual({ statusCode: 200, body: luna });
  });

  test("foto que não é texto vira texto vazio", async () => {
    const changePhoto = { execute: vi.fn(async () => luna) };

    await new ChangePetPhotoController(ids, changePhoto).handle({ body: { photo: 42 }, query: { id: luna.id }, user: ana });

    expect(changePhoto.execute).toHaveBeenCalledWith({ userId: ana.id, id: luna.id, photo: "" });
  });

  test("id inválido lança o erro do validador", async () => {
    const changePhoto = { execute: vi.fn(async () => luna) };
    const controller = new ChangePetPhotoController(rejectingValidator(messages.invalidId), changePhoto);

    await expect(controller.handle({ body: {}, query: { id: "x" }, user: ana })).rejects.toThrow(
      new ValidationError(messages.invalidId),
    );
    expect(changePhoto.execute).not.toHaveBeenCalled();
  });
});

describe("RemovePetPhotoController", { tags: ["RF-02", "RF-05"] }, () => {
  test("pede a remoção com photo null", async () => {
    const changePhoto = { execute: vi.fn(async () => luna) };

    const response = await new RemovePetPhotoController(ids, changePhoto).handle({ body: {}, query: { id: luna.id }, user: ana });

    expect(changePhoto.execute).toHaveBeenCalledWith({ userId: ana.id, id: luna.id, photo: null });
    expect(response).toEqual({ statusCode: 200, body: luna });
  });

  test("id inválido lança o erro do validador", async () => {
    const changePhoto = { execute: vi.fn(async () => luna) };
    const controller = new RemovePetPhotoController(rejectingValidator(messages.invalidId), changePhoto);

    await expect(controller.handle({ body: {}, query: { id: "x" }, user: ana })).rejects.toThrow(
      new ValidationError(messages.invalidId),
    );
  });
});
