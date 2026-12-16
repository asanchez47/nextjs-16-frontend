import "server-only";

import qs from "qs";
import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL, authHeaders } from "./client";
import { requireUser } from "./auth";
import { getTenantBySlug } from "./tenants";

export type Reservation = {
  id: number;
  documentId: string;
  name: string;
  persons: number;
  date: string;
  updatedAt: string;
};

export type ReservationInput = {
  name: string;
  persons: number;
  date: Date;
};

// ─── Lecturas (solo las del usuario) ────────────────

/**
 * Reservas del usuario conectado, ordenadas por fecha.
 *
 * Redirige a `/signin` si no hay una sesión válida. Nunca devuelve
 * reservas de otros usuarios.
 */
export async function getReservations(): Promise<Reservation[]> {
  const user = await requireUser();
  return fetchUserReservations(user.documentId, user.tenantSlug);
}

/**
 * Una reserva del usuario conectado.
 *
 * Redirige a `/signin` si no hay una sesión válida. Devuelve `null` tanto si
 * la reserva no existe como si es de otro usuario, para no revelar que existe.
 *
 * @param documentId - El `documentId` de la reserva en Strapi.
 * @returns La reserva, o `null`.
 */
export async function getReservation(
  documentId: string,
): Promise<Reservation | null> {
  const user = await requireUser();
  const reservations = await fetchUserReservations(
    user.documentId,
    user.tenantSlug,
    documentId,
  );
  return reservations[0] ?? null;
}

async function fetchUserReservations(
  userDocumentId: string,
  tenantSlug: string,
  documentId?: string,
): Promise<Reservation[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("reservations");

  const query = qs.stringify(
    {
      filters: {
        user: { documentId: { $eq: userDocumentId } },
        tenant: { slug: { $eq: tenantSlug } },
        ...(documentId && { documentId: { $eq: documentId } }),
      },
      sort: "date:asc",
    },
    { encodeValuesOnly: true },
  );

  const response = await fetch(`${BASE_URL}/api/reservations?${query}`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(`No se pudieron cargar las reservas (status ${response.status}).`);
  }

  const json = await response.json();
  return json.data;
}

// ─── Escrituras ─────────────────────────────────────

/**
 * Crea una reserva cuyo dueño es el usuario conectado.
 *
 * El dueño sale de la sesión verificada, nunca de los datos recibidos.
 * Redirige a `/signin` si no hay una sesión válida.
 *
 * @param input - Datos ya validados (por ejemplo, con `ReservationSchema`).
 * @throws Si Strapi rechaza la reserva.
 */
export async function createReservationInStrapi(input: ReservationInput) {
  const user = await requireUser();
  const tenant = await getTenantBySlug(user.tenantSlug);
  if (!tenant) throw new Error("Restaurante no encontrado.");

  const response = await fetch(`${BASE_URL}/api/reservations`, {
    method: "POST",
    headers: authHeaders(),
    // shortcut: toISOString usa la zona horaria del servidor; vale en local, revisar al desplegar
    body: JSON.stringify({
      data: {
        ...input,
        date: input.date.toISOString(),
        user: { connect: [user.documentId] },
        tenant: { connect: [tenant.documentId] },
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`No se pudo crear la reserva (status ${response.status}).`);
  }
}

/**
 * Borra una reserva, solo si es del usuario conectado.
 *
 * Redirige a `/signin` si no hay una sesión válida.
 *
 * @param documentId - El `documentId` de la reserva en Strapi.
 * @throws "Reserva no encontrada" si no existe o es de otro usuario,
 *   o un error si Strapi no la puede borrar.
 */
export async function deleteReservationInStrapi(documentId: string) {
  const existing = await getReservation(documentId);
  if (!existing) {
    throw new Error("Reserva no encontrada");
  }
  const response = await fetch(
    `${BASE_URL}/api/reservations/${encodeURIComponent(documentId)}`,
    { method: "DELETE", headers: authHeaders() },
  );

  if (!response.ok) {
    throw new Error(`No se pudo borrar la reserva (status ${response.status}).`);
  }
}

/**
 * Actualiza una reserva, solo si es del usuario conectado. El dueño no cambia.
 *
 * Redirige a `/signin` si no hay una sesión válida.
 *
 * @param documentId - El `documentId` de la reserva en Strapi.
 * @param input - Datos ya validados (por ejemplo, con `ReservationSchema`).
 * @throws "Reserva no encontrada" si no existe o es de otro usuario,
 *   o un error si Strapi la rechaza.
 */
export async function updateReservationInStrapi(
  documentId: string,
  input: ReservationInput,
) {
  const existing = await getReservation(documentId);
  if (!existing) {
    throw new Error("Reserva no encontrada");
  }
  const response = await fetch(
    `${BASE_URL}/api/reservations/${encodeURIComponent(documentId)}`,
    {
      method: "PUT",
      headers: authHeaders(),
      // shortcut: toISOString usa la zona horaria del servidor; vale en local, revisar al desplegar
      body: JSON.stringify({
        data: { ...input, date: input.date.toISOString() },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`No se pudo actualizar la reserva (status ${response.status}).`);
  }
}
