import { z } from "zod";

export const LoginSchema = z.object({
  email: z.email("Escribe un email válido."),
  password: z.string().min(1, "Escribe tu contraseña."),
});