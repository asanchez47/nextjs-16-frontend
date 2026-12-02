"use server";

import { refresh } from "next/cache";
import { BASE_URL } from "@/lib/strapi";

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

  const name = fields.name.trim();
  const persons = Number(fields.persons);
  const date = new Date(fields.date);

  if (!name) {
    return { ok: false, message: "El nombre es obligatorio.", fields };
  }

  if (!Number.isInteger(persons) || persons < 1) {
    return { ok: false, message: "Tiene que ser al menos 1 persona", fields };
  }

  if (Number.isNaN(date.getTime())) {
    // línea 30
    return { ok: false, message: "La fecha no es válida.", fields };
  }
  const response = await fetch(`${BASE_URL}/api/reservations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
    },
    body: JSON.stringify({
      data: {
        name,
        persons,
        // shortcut: interpreta la hora en la zona del servidor; vale en local, revisar al desplegar
        date: date.toISOString(),
      },
    }),
  });

  if (!response.ok) {
    return {
      ok: false,
      message: `No se pudo crear la reserva (status ${response.status}).`,
      fields,
    };
  }

  refresh(); // refresca la página para que se vea la nueva reserva
  return { ok: true, message: "Reserva creada con éxito." };
}


export async function deleteReservation(formData: FormData){
  const documentId = String(formData.get("documentId") ?? "");
  if (!documentId) return;

  const response = await fetch(`${BASE_URL}/api/reservations/${encodeURIComponent(documentId)}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
    },
  });

  if (!response.ok) {
    throw new Error(`No se pudo borrar la reserva (status ${response.status})`);
  }

  refresh(); // refresca la página para que se vea la reserva eliminada
}

