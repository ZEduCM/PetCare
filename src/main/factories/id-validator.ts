import { z } from "zod";
import { messages } from "@/messages";
import { ZodValidator } from "@/validators/zod-validator";

export const makeIdValidator = () =>
  new ZodValidator(z.object({ id: z.uuid({ error: messages.invalidId }) }));
