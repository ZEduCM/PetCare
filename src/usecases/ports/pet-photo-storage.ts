import type { PetPhoto } from "@/entities";

export interface PetPhotoStorage {
  /** Guarda a foto e devolve a URL pública. */
  save(petId: string, photo: PetPhoto): Promise<string>;
  remove(url: string): Promise<void>;
}
