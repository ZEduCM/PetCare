import { describe, expect, test, vi } from "vitest";
import { PetPhoto } from "@/entities";
import { messages } from "@/messages";
import { InlinePetPhotoStorage } from "@/repositories/pet-photos/inline-pet-photo-storage";
import { SupabasePetPhotoStorage } from "@/repositories/pet-photos/supabase-pet-photo-storage";
import { UnconfiguredPetPhotoStorage } from "@/repositories/pet-photos/unconfigured-pet-photo-storage";
import { ServiceUnavailableError } from "@/usecases/errors";
import type { PetPhotoStorage } from "@/usecases/ports/pet-photo-storage";

const jpeg = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
const publicBase = "https://abc.supabase.co/storage/v1/object/public/pet-photos/";

function fakeClient(uploadError: Error | null = null) {
  const bucket = {
    upload: vi.fn(async () => ({ data: {}, error: uploadError })),
    getPublicUrl: vi.fn((path: string) => ({ data: { publicUrl: `${publicBase}${path}` } })),
    remove: vi.fn(async () => ({ data: [], error: null })),
  };
  const client = { storage: { from: vi.fn(() => bucket) } };
  return { client, bucket };
}

function supabaseStorage(uploadError: Error | null = null) {
  const { client, bucket } = fakeClient(uploadError);
  // O teste usa só a parte de storage do cliente.
  const storage = new SupabasePetPhotoStorage(client as never);
  return { client, bucket, storage };
}

describe("SupabasePetPhotoStorage", { tags: ["RF-02"] }, () => {
  test("envia para <petId>/<uuid>.jpg e devolve a URL pública", async () => {
    const { client, bucket, storage } = supabaseStorage();

    const url = await storage.save("pet-1", PetPhoto.fromDataUrl(jpeg));

    expect(client.storage.from).toHaveBeenCalledWith("pet-photos");
    const [path, bytes, options] = bucket.upload.mock.calls[0] as unknown as [string, Uint8Array, object];
    expect(path).toMatch(/^pet-1\/[0-9a-f-]{36}\.jpg$/);
    expect(bytes.length).toBe(10);
    expect(options).toEqual({ contentType: "image/jpeg", upsert: false });
    expect(url).toBe(`${publicBase}${path}`);
  });

  test("lança quando o upload falha", async () => {
    const { storage } = supabaseStorage(new Error("x"));

    await expect(storage.save("pet-1", PetPhoto.fromDataUrl(jpeg))).rejects.toThrow("x");
  });

  test("remove pelo caminho da URL pública", async () => {
    const { bucket, storage } = supabaseStorage();

    await storage.remove(`${publicBase}pet-1/a.jpg`);

    expect(bucket.remove).toHaveBeenCalledWith(["pet-1/a.jpg"]);
  });

  test.each([jpeg, "https://outro.test/a.jpg"])("ignora URLs que não são do bucket: %s", async (url) => {
    const { bucket, storage } = supabaseStorage();

    await storage.remove(url);

    expect(bucket.remove).not.toHaveBeenCalled();
  });
});

describe("InlinePetPhotoStorage", { tags: ["RF-02"] }, () => {
  test("devolve o próprio data URL e não apaga nada", async () => {
    const storage: PetPhotoStorage = new InlinePetPhotoStorage();

    expect(await storage.save("pet-1", PetPhoto.fromDataUrl(jpeg))).toBe(jpeg);
    await expect(storage.remove(jpeg)).resolves.toBeUndefined();
  });
});

describe("UnconfiguredPetPhotoStorage", { tags: ["RF-06"] }, () => {
  test("recusa salvar e apagar com 503", async () => {
    const storage: PetPhotoStorage = new UnconfiguredPetPhotoStorage();
    const error = new ServiceUnavailableError(messages.photoStorageUnavailable);

    await expect(storage.save("pet-1", PetPhoto.fromDataUrl(jpeg))).rejects.toThrow(error);
    await expect(storage.remove("https://x/y.jpg")).rejects.toThrow(error);
  });
});
