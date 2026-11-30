import { type Pet, PetPhoto } from "@/entities";
import { messages } from "@/messages";
import { NotFoundError } from "../errors";
import type { PetPhotoStorage } from "../ports/pet-photo-storage";
import type { PetRepository } from "../ports/pet-repository";
import type { UseCase } from "../use-case";

export interface ChangePetPhotoInput {
  userId: string;
  id: string;
  /** Data URL da nova foto, ou null para remover a foto atual. */
  photo: string | null;
}

export class ChangePetPhoto implements UseCase<ChangePetPhotoInput, Pet> {
  constructor(
    private readonly pets: PetRepository,
    private readonly storage: PetPhotoStorage,
    private readonly logError: (error: unknown) => void = console.error,
  ) {}

  async execute({ userId, id, photo }: ChangePetPhotoInput) {
    const pet = await this.pets.findById(userId, id);
    if (!pet) throw new NotFoundError(messages.petNotFound);

    const newUrl =
      photo === null
        ? ""
        : await this.storage.save(pet.id, PetPhoto.fromDataUrl(photo));
    const oldUrl = pet.photoUrl;

    pet.changePhoto(newUrl);
    await this.pets.updatePhoto(pet);

    // A foto antiga só sai depois que o pet aponta para a nova.
    if (oldUrl && oldUrl !== newUrl) {
      try {
        await this.storage.remove(oldUrl);
      } catch (error) {
        this.logError(error);
      }
    }
    return pet;
  }
}
