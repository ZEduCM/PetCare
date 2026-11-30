import type { PetPhoto } from "@/entities";
import type { PetPhotoStorage } from "@/usecases/ports/pet-photo-storage";

/**
 * Guarda a foto no próprio banco, como data URL. Só para testes e bancos
 * locais: ligado por PET_PHOTOS_INLINE=true.
 */
export class InlinePetPhotoStorage implements PetPhotoStorage {
  async save(_petId: string, photo: PetPhoto) {
    return photo.toDataUrl();
  }

  async remove() {}
}
