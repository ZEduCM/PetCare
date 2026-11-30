import type { Pet } from "@/entities";
import type { ChangePetPhotoInput } from "@/usecases/pets/change-pet-photo";
import type { UseCase } from "@/usecases/use-case";
import type { Validator } from "@/validators/validator";
import { ok, text, type AuthenticatedRequest, type Controller } from "../http";

export class ChangePetPhotoController
  implements Controller<AuthenticatedRequest>
{
  constructor(
    private readonly validator: Validator<{ id: string }>,
    private readonly changePetPhoto: UseCase<ChangePetPhotoInput, Pet>,
  ) {}

  async handle({ body, query, user }: AuthenticatedRequest) {
    const { id } = this.validator.validate(query);
    const pet = await this.changePetPhoto.execute({
      userId: user.id,
      id,
      photo: text(body.photo),
    });
    return ok(pet);
  }
}
