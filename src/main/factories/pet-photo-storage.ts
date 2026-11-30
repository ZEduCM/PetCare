import { createClient } from "@supabase/supabase-js";
import { InlinePetPhotoStorage } from "@/repositories/pet-photos/inline-pet-photo-storage";
import { SupabasePetPhotoStorage } from "@/repositories/pet-photos/supabase-pet-photo-storage";
import { UnconfiguredPetPhotoStorage } from "@/repositories/pet-photos/unconfigured-pet-photo-storage";
import type { PetPhotoStorage } from "@/usecases/ports/pet-photo-storage";

/**
 * O desenvolvimento local usa o mesmo banco da produção, então o modo inline
 * (foto gravada no banco) só liga com PET_PHOTOS_INLINE=true, nunca pelo
 * NODE_ENV.
 */
export function makePetPhotoStorage(
  env: Record<string, string | undefined> = process.env,
): PetPhotoStorage {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = env;

  if (url && key) {
    return new SupabasePetPhotoStorage(
      createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    );
  }
  if (env.PET_PHOTOS_INLINE === "true") return new InlinePetPhotoStorage();
  return new UnconfiguredPetPhotoStorage();
}
