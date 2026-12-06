import { z } from "zod";

export const ReservationSchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio."),
  persons: z.coerce
    .number()
    .int("Tiun número entero.")
    .min(1, "Tiene que ser aene que ser l menos 1 persona"),
  date: z.coerce.date({ error: "La fecha no es válida." }),
});