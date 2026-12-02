import { z } from "zod";

export const ReservationSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio."),
  persons: z.coerce
    .number()
    .int("Tiene que ser un número entero.")
    .min(1, "Tiene que ser al menos 1 persona"),
  date: z.coerce.date({ error: "La fecha no es válida." }),
});