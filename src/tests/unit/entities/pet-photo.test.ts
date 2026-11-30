import { describe, expect, test } from "vitest";
import { PetPhoto } from "@/entities";
import { messages } from "@/messages";
import { ValidationError } from "@/validators/validation-error";

const jpeg = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

// Primeiros bytes de cada formato ("assinatura").
const signatures: Record<string, number[]> = {
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  "image/webp": [...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP")],
};

function dataUrl(type: string, bytes: number) {
  const data = Buffer.alloc(bytes, 1);
  Buffer.from(signatures[type]).copy(data);
  return `data:${type};base64,${data.toString("base64")}`;
}

describe("PetPhoto", { tags: ["RF-04"] }, () => {
  test("aceita data URL JPEG", () => {
    const photo = PetPhoto.fromDataUrl(jpeg);

    expect(photo.contentType).toBe("image/jpeg");
    expect(photo.extension).toBe("jpg");
    expect(photo.bytes.length).toBe(10);
    expect(photo.toDataUrl()).toBe(jpeg);
  });

  test.each([
    ["image/png", "png"],
    ["image/webp", "webp"],
  ])("aceita %s", (type, extension) => {
    expect(PetPhoto.fromDataUrl(dataUrl(type, 16)).extension).toBe(extension);
  });

  test.each([
    "data:image/gif;base64,R0lGODdh",
    "https://x/y.jpg",
    "data:image/png;base64,",
    "data:image/png;base64,@@@",
  ])("recusa %j", (value) => {
    expect(() => PetPhoto.fromDataUrl(value)).toThrow(new ValidationError(messages.invalidPhoto));
  });

  test.each([
    ["PNG declarado com bytes de JPEG", `data:image/png;base64,${Buffer.from([0xff, 0xd8, 0xff, 0xe0]).toString("base64")}`],
    ["JPEG declarado com texto", `data:image/jpeg;base64,${Buffer.from("<html>oi</html>").toString("base64")}`],
    ["WebP sem a marca WEBP", `data:image/webp;base64,${Buffer.from("RIFF0000AVI LIST").toString("base64")}`],
  ])("recusa bytes que não batem com o tipo: %s", (_label, value) => {
    expect(() => PetPhoto.fromDataUrl(value)).toThrow(new ValidationError(messages.invalidPhoto));
  });

  test("aceita exatamente 2 MB", () => {
    expect(PetPhoto.fromDataUrl(dataUrl("image/jpeg", PetPhoto.MAX_BYTES)).bytes.length).toBe(PetPhoto.MAX_BYTES);
  });

  test("recusa acima de 2 MB", () => {
    expect(() => PetPhoto.fromDataUrl(dataUrl("image/jpeg", PetPhoto.MAX_BYTES + 1))).toThrow(
      new ValidationError(messages.photoTooLarge),
    );
  });
});
