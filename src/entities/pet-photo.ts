import { messages } from "@/messages";
import { ValidationError } from "@/validators/validation-error";

export type PetPhotoType = "image/jpeg" | "image/png" | "image/webp";

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

/** Confere os primeiros bytes: o tipo declarado no data URL não basta. */
const signatureMatches: Record<PetPhotoType, (bytes: Buffer) => boolean> = {
  "image/jpeg": (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": (bytes) =>
    bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (bytes) =>
    bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP",
};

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

    const contentType = match[1] as PetPhotoType;
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > PetPhoto.MAX_BYTES) {
      throw new ValidationError(messages.photoTooLarge);
    }
    if (!signatureMatches[contentType](bytes)) {
      throw new ValidationError(messages.invalidPhoto);
    }
    return new PetPhoto(contentType, bytes);
  }

  get extension() {
    return extensions[this.contentType];
  }

  toDataUrl() {
    return `data:${this.contentType};base64,${Buffer.from(this.bytes).toString("base64")}`;
  }
}
