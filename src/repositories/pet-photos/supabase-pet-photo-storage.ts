import type { SupabaseClient } from "@supabase/supabase-js";
import type { PetPhoto } from "@/entities";
import type { PetPhotoStorage } from "@/usecases/ports/pet-photo-storage";

export const PET_PHOTOS_BUCKET = "pet-photos";

/** Fotos no bucket público do Supabase Storage, em <petId>/<uuid>.<ext>. */
export class SupabasePetPhotoStorage implements PetPhotoStorage {
  constructor(
    private readonly client: Pick<SupabaseClient, "storage">,
    private readonly bucket = PET_PHOTOS_BUCKET,
  ) {}

  async save(petId: string, photo: PetPhoto) {
    const path = `${petId}/${crypto.randomUUID()}.${photo.extension}`;
    const files = this.client.storage.from(this.bucket);

    const { error } = await files.upload(path, photo.bytes, {
      contentType: photo.contentType,
      upsert: false,
    });
    if (error) throw error;

    return files.getPublicUrl(path).data.publicUrl;
  }

  async remove(url: string) {
    const marker = `/storage/v1/object/public/${this.bucket}/`;
    const start = url.indexOf(marker);
    if (start === -1) return;

    const path = decodeURIComponent(url.slice(start + marker.length));
    const { error } = await this.client.storage.from(this.bucket).remove([path]);
    if (error) throw error;
  }
}
