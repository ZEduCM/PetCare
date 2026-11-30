import { describe, expect, test } from "vitest";
import { makePetPhotoStorage } from "@/main/factories/pet-photo-storage";
import { InlinePetPhotoStorage } from "@/repositories/pet-photos/inline-pet-photo-storage";

describe("ambiente dos testes de integração", { tags: ["RF-02"] }, () => {
  test("PHOTO-07 — nunca usa o Supabase real, mesmo com chaves no terminal", () => {
    expect(makePetPhotoStorage()).toBeInstanceOf(InlinePetPhotoStorage);
  });
});
