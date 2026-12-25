import { z } from "zod";

export const authCredentialsSchema = z.object({
  login: z.string().trim().toLowerCase().pipe(z.email()),
  password: z
    .string()
    .min(8)
    .regex(/\p{L}/u)
    .regex(/\d/),
});
