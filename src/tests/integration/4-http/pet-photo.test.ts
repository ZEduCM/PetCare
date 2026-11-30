import { describe, expect, test } from "vitest";
import { messages } from "@/messages";
import { ApiClient } from "@/tests/support/api-client";
import { createPet, signUp } from "@/tests/support/builders";
import type { Pet } from "@/types";

const photo = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

async function signedInWithPet() {
  const client = new ApiClient();
  await signUp(client);
  const pet = await createPet(client);
  return { client, pet };
}

describe("PUT e DELETE /api/pets/photo", { tags: ["RF-02", "RF-05", "RF-09"] }, () => {
  test("PHOTO-01 — sem login responde 401", async () => {
    const { pet } = await signedInWithPet();
    const anonymous = new ApiClient();

    expect((await anonymous.put(`/api/pets/photo?id=${pet.id}`, { photo })).status).toBe(401);
    expect((await anonymous.delete(`/api/pets/photo?id=${pet.id}`)).status).toBe(401);
  });

  test("PHOTO-02 — PUT grava a foto", async () => {
    const { client, pet } = await signedInWithPet();

    const response = await client.put<Pet>(`/api/pets/photo?id=${pet.id}`, { photo });

    expect(response.status).toBe(200);
    expect(response.body.photoUrl).toBe(photo);
    expect((await client.get<Pet[]>("/api/pets")).body[0].photoUrl).toBe(photo);
  });

  test("PHOTO-03 — DELETE remove a foto", async () => {
    const { client, pet } = await signedInWithPet();
    await client.put(`/api/pets/photo?id=${pet.id}`, { photo });

    const response = await client.delete<Pet>(`/api/pets/photo?id=${pet.id}`);

    expect(response.status).toBe(200);
    expect(response.body.photoUrl).toBe("");
  });

  test("PHOTO-04 — pet de outro usuário responde 404 e não muda", async () => {
    const { client: owner, pet } = await signedInWithPet();
    const { client: other } = await signedInWithPet();

    expect(await other.put(`/api/pets/photo?id=${pet.id}`, { photo })).toEqual({
      status: 404,
      body: { message: messages.petNotFound },
    });
    expect((await owner.get<Pet[]>("/api/pets")).body[0].photoUrl).toBe("");
  });

  test("PHOTO-05 — imagem inválida responde 400", async () => {
    const { client, pet } = await signedInWithPet();

    expect(await client.put(`/api/pets/photo?id=${pet.id}`, { photo: "data:image/gif;base64,R0lGODdh" })).toEqual({
      status: 400,
      body: { message: messages.invalidPhoto },
    });
  });

  test("PHOTO-06 — id inválido responde 400", async () => {
    const { client } = await signedInWithPet();

    expect(await client.put("/api/pets/photo?id=abc", { photo })).toEqual({
      status: 400,
      body: { message: messages.invalidId },
    });
  });
});
