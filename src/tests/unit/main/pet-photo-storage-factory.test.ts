import { describe, expect, test } from "vitest";
import { makePetPhotoStorage } from "@/main/factories/pet-photo-storage";
import { InlinePetPhotoStorage } from "@/repositories/pet-photos/inline-pet-photo-storage";
import { SupabasePetPhotoStorage } from "@/repositories/pet-photos/supabase-pet-photo-storage";
import { UnconfiguredPetPhotoStorage } from "@/repositories/pet-photos/unconfigured-pet-photo-storage";

const keys = { SUPABASE_URL: "https://abc.supabase.co", SUPABASE_SECRET_KEY: "sb_secret_x" };

describe("makePetPhotoStorage", { tags: ["RF-02"] }, () => {
  test("usa o Supabase com as duas chaves", () => {
    expect(makePetPhotoStorage(keys)).toBeInstanceOf(SupabasePetPhotoStorage);
  });

  test("usa o modo inline só com PET_PHOTOS_INLINE=true", () => {
    expect(
      makePetPhotoStorage({ SUPABASE_URL: "", SUPABASE_SECRET_KEY: "", PET_PHOTOS_INLINE: "true" }),
    ).toBeInstanceOf(InlinePetPhotoStorage);
  });

  test("em desenvolvimento, sem chaves, não grava fotos no banco compartilhado", () => {
    expect(makePetPhotoStorage({ NODE_ENV: "development" })).toBeInstanceOf(UnconfiguredPetPhotoStorage);
  });

  test("com só uma das chaves, fica sem armazenamento", () => {
    expect(makePetPhotoStorage({ SUPABASE_URL: keys.SUPABASE_URL })).toBeInstanceOf(UnconfiguredPetPhotoStorage);
  });
});
