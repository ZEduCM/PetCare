import { messages } from "@/messages";
import { ValidationError } from "@/validators/validation-error";

export type PetPhotoType = "image/jpeg" | "image/png" | "image/webp";

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

const extensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

/** Foto do pet recebida pela API como data URL (base64). */
export class PetPhoto {
  static readonly MAX_BYTES = 2 * 1024 * 1024;

  private constructor(
    readonly contentType: PetPhotoType,
    readonly bytes: Uint8Array,
  ) {}

  static fromDataUrl(value: string) {
    const match = DATA_URL.exec(value);
    if (!match) throw new ValidationError(messages.invalidPhoto);

    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > PetPhoto.MAX_BYTES) {
      throw new ValidationError(messages.photoTooLarge);
    }
    return new PetPhoto(match[1] as PetPhotoType, bytes);
  }

  get extension() {
    return extensions[this.contentType];
  }

  toDataUrl() {
    return `data:${this.contentType};base64,${Buffer.from(this.bytes).toString("base64")}`;
  }
}
