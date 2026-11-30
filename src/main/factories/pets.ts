import { ChangePetPhotoController } from "@/controllers/pets/change-pet-photo-controller";
import { CreatePetController } from "@/controllers/pets/create-pet-controller";
import { ListPetsController } from "@/controllers/pets/list-pets-controller";
import { RemovePetPhotoController } from "@/controllers/pets/remove-pet-photo-controller";
import { ChangePetPhoto } from "@/usecases/pets/change-pet-photo";
import { CreatePet } from "@/usecases/pets/create-pet";
import { GetPet } from "@/usecases/pets/get-pet";
import { ListPets } from "@/usecases/pets/list-pets";
import { withAuthentication } from "./auth";
import { makeIdValidator } from "./id-validator";
import { makePetPhotoStorage } from "./pet-photo-storage";
import { makePetRepository } from "./repositories";

export const makeGetPet = () => new GetPet(makePetRepository());

export const makeListPetsController = () =>
  withAuthentication(new ListPetsController(new ListPets(makePetRepository())));

export const makeCreatePetController = () =>
  withAuthentication(new CreatePetController(new CreatePet(makePetRepository())));

const makeChangePetPhoto = () =>
  new ChangePetPhoto(makePetRepository(), makePetPhotoStorage());

export const makeChangePetPhotoController = () =>
  withAuthentication(
    new ChangePetPhotoController(makeIdValidator(), makeChangePetPhoto()),
  );

export const makeRemovePetPhotoController = () =>
  withAuthentication(
    new RemovePetPhotoController(makeIdValidator(), makeChangePetPhoto()),
  );
