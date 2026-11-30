import { messages } from "@/messages";
import { ServiceUnavailableError } from "@/usecases/errors";
import type { PetPhotoStorage } from "@/usecases/ports/pet-photo-storage";

/** Usado quando faltam as chaves do Supabase: o envio de foto responde 503. */
export class UnconfiguredPetPhotoStorage implements PetPhotoStorage {
  async save(): Promise<string> {
    throw new ServiceUnavailableError(messages.photoStorageUnavailable);
  }

  async remove(): Promise<void> {
    throw new ServiceUnavailableError(messages.photoStorageUnavailable);
  }
}
