import { describe, expect, test } from "vitest";
import { PetPhoto } from "@/entities";
import { messages } from "@/messages";
import { ValidationError } from "@/validators/validation-error";

const jpeg = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

function dataUrl(type: string, bytes: number) {
  return `data:${type};base64,${Buffer.alloc(bytes, 1).toString("base64")}`;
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
    expect(PetPhoto.fromDataUrl(dataUrl(type, 4)).extension).toBe(extension);
  });

  test.each([
    "data:image/gif;base64,R0lGODdh",
    "https://x/y.jpg",
    "data:image/png;base64,",
    "data:image/png;base64,@@@",
  ])("recusa %j", (value) => {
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
