import { adaptRoute } from "@/main/adapters/next-route-adapter";
import {
  makeChangePetPhotoController,
  makeRemovePetPhotoController,
} from "@/main/factories/pets";

export const PUT = adaptRoute(makeChangePetPhotoController());
export const DELETE = adaptRoute(makeRemovePetPhotoController());
