import { describe, expect, test, vi } from "vitest";
import { messages } from "@/messages";
import { Pet } from "@/entities";
import { NotFoundError } from "@/usecases/errors";
import { ChangePetPhoto } from "@/usecases/pets/change-pet-photo";
import { CreatePet } from "@/usecases/pets/create-pet";
import { GetPet } from "@/usecases/pets/get-pet";
import { ListPets } from "@/usecases/pets/list-pets";
import { ValidationError } from "@/validators/validation-error";
import { InMemoryPetPhotoStorage, InMemoryPetRepository } from "@/tests/support/fakes";

const data = { name: " Luna ", type: "Gato", breed: "SRD", age: "2", weight: "3.5" };

function setup() {
  const pets = new InMemoryPetRepository();
  return {
    pets,
    createPet: new CreatePet(pets),
    listPets: new ListPets(pets),
    getPet: new GetPet(pets),
  };
}

describe("CreatePet", { tags: ["RF-02"] }, () => {
  test("grava o pet do usuário com os dados normalizados", async () => {
    const { pets, createPet } = setup();

    const pet = await createPet.execute({ userId: "user-1", data });

    expect(pet.ownerId).toBe("user-1");
    expect(pet.name).toBe("Luna");
    expect(pet.icon).toBe("🐾");
    expect(pets.pets).toEqual([pet]);
  });

  test("não grava nada quando os dados são inválidos", async () => {
    const { pets, createPet } = setup();

    await expect(createPet.execute({ userId: "user-1", data: { ...data, breed: "" } })).rejects.toThrow(
      new ValidationError(messages.requiredFields),
    );
    expect(pets.pets).toEqual([]);
  });
});

describe("ListPets", { tags: ["RF-02", "RF-09"] }, () => {
  test("retorna só os pets do usuário", async () => {
    const { createPet, listPets } = setup();
    const luna = await createPet.execute({ userId: "user-1", data });
    await createPet.execute({ userId: "user-2", data: { ...data, name: "Bob" } });

    expect(await listPets.execute({ userId: "user-1" })).toEqual([luna]);
  });
});

describe("GetPet", { tags: ["RF-02", "RF-09"] }, () => {
  test("encontra o pet só para o dono", async () => {
    const { createPet, getPet } = setup();
    const luna = await createPet.execute({ userId: "user-1", data });

    expect(await getPet.execute({ userId: "user-1", id: luna.id })).toBe(luna);
    expect(await getPet.execute({ userId: "user-2", id: luna.id })).toBeNull();
  });
});

const jpeg = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

function photoSetup(photoUrl = "") {
  const pets = new InMemoryPetRepository();
  const storage = new InMemoryPetPhotoStorage();
  const logError = vi.fn();
  const luna = new Pet({ ...data, ownerId: "user-1", photoUrl });
  pets.pets.push(luna);
  return { pets, storage, logError, luna, changePhoto: new ChangePetPhoto(pets, storage, logError) };
}

describe("ChangePetPhoto", { tags: ["RF-02", "RF-09"] }, () => {
  test("salva a foto e grava a URL no pet", async () => {
    const { pets, changePhoto, luna } = photoSetup();

    const pet = await changePhoto.execute({ userId: "user-1", id: luna.id, photo: jpeg });

    expect(pet.photoUrl).toBe(`https://photos.test/${luna.id}/1.jpg`);
    expect((await pets.findById("user-1", luna.id))?.photoUrl).toBe(pet.photoUrl);
  });

  test("troca a foto e só apaga a antiga depois de gravar a nova", async () => {
    const { pets, storage, changePhoto, luna } = photoSetup("https://photos.test/old.jpg");
    const removedWhenSaved: number[] = [];
    const update = pets.updatePhoto.bind(pets);
    vi.spyOn(pets, "updatePhoto").mockImplementation(async (pet) => {
      removedWhenSaved.push(storage.removed.length);
      await update(pet);
    });

    await changePhoto.execute({ userId: "user-1", id: luna.id, photo: jpeg });

    expect(removedWhenSaved).toEqual([0]);
    expect(storage.removed).toEqual(["https://photos.test/old.jpg"]);
  });

  test("remove a foto (photo null)", async () => {
    const { storage, changePhoto, luna } = photoSetup("https://photos.test/old.jpg");

    const pet = await changePhoto.execute({ userId: "user-1", id: luna.id, photo: null });

    expect(pet.photoUrl).toBe("");
    expect(storage.removed).toEqual(["https://photos.test/old.jpg"]);
    expect(storage.saved).toEqual([]);
  });

  test("pet de outro usuário dá NotFoundError", async () => {
    const { storage, changePhoto, luna } = photoSetup();

    await expect(changePhoto.execute({ userId: "user-2", id: luna.id, photo: jpeg })).rejects.toThrow(
      new NotFoundError(messages.petNotFound),
    );
    expect(storage.saved).toEqual([]);
  });

  test("imagem inválida dá ValidationError", async () => {
    const { storage, changePhoto, luna } = photoSetup();

    await expect(
      changePhoto.execute({ userId: "user-1", id: luna.id, photo: "data:image/gif;base64,R0lGODdh" }),
    ).rejects.toThrow(new ValidationError(messages.invalidPhoto));
    expect(storage.saved).toEqual([]);
    expect(luna.photoUrl).toBe("");
  });

  test("falha ao apagar a antiga não derruba a troca", async () => {
    const { storage, logError, changePhoto, luna } = photoSetup("https://photos.test/old.jpg");
    storage.failRemove = true;

    const pet = await changePhoto.execute({ userId: "user-1", id: luna.id, photo: jpeg });

    expect(pet.photoUrl).toBe(`https://photos.test/${luna.id}/1.jpg`);
    expect(logError).toHaveBeenCalledTimes(1);
  });

  test("falha ao gravar no banco apaga a foto nova e mantém a antiga", async () => {
    const { pets, storage, changePhoto, luna } = photoSetup("https://photos.test/old.jpg");
    vi.spyOn(pets, "updatePhoto").mockRejectedValue(new Error("db offline"));

    await expect(changePhoto.execute({ userId: "user-1", id: luna.id, photo: jpeg })).rejects.toThrow("db offline");

    expect(storage.removed).toEqual([`https://photos.test/${luna.id}/1.jpg`]);
    expect((await pets.findById("user-1", luna.id))?.photoUrl).toBe("https://photos.test/old.jpg");
  });
});
