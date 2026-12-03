"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  createReservationInStrapi,
  deleteReservationInStrapi,
  updateReservationInStrapi,
} from "@/lib/strapi";
import { ReservationSchema } from "./schema";

export type FormState = {
  ok: boolean;
  message: string;
  fields?: { name: string; persons: string; date: string };
};

export async function createReservation(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const fields = {
    name: String(formData.get("name") ?? ""),
    persons: String(formData.get("persons") ?? ""),
    date: String(formData.get("date") ?? ""),
  };

  const result = ReservationSchema.safeParse(fields);
  if (!result.success) {
    return { ok: false, message: result.error.issues[0].message, fields };
  }

  try {
    await createReservationInStrapi(result.data);
  } catch (error) {
    return { ok: false, message: (error as Error).message, fields };
  }

  updateTag("reservations");
  refresh(); // Refresh the current page to reflect the new reservation
  return { ok: true, message: "Reserva creada con éxito." };
}

export async function deleteReservation(formData: FormData) {
  // shortcut: cualquiera puede borrar cualquier reserva; comprobar el usuario cuando haya login (semana 2)
  const documentId = String(formData.get("documentId") ?? "");
  if (!documentId) return;

  await deleteReservationInStrapi(documentId);
  updateTag("reservations");
  refresh(); // Refresh the current page to reflect the deleted reservation
}


export async function updateReservation(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  // shortcut: cualquiera puede editar cualquier reserva; comprobar el usuario cuando haya login (semana 2)
  const documentId = String(formData.get("documentId") ?? "");
  const fields = {
    name: String(formData.get("name") ?? ""),
    persons: String(formData.get("persons") ?? ""),
    date: String(formData.get("date") ?? ""),
  };

  if (!documentId) {
    return { ok: false, message: "No se sabe qué reserva editar.", fields };
  }

  const result = ReservationSchema.safeParse(fields);
  if (!result.success) {
    return { ok: false, message: result.error.issues[0].message, fields };
  }

  try {
    await updateReservationInStrapi(documentId, result.data);
  } catch (error) {
    return { ok: false, message: (error as Error).message, fields };
  }

  updateTag("reservations");
  refresh(); // Refresh the current page to reflect the updated reservation
  redirect("/reservations");
}