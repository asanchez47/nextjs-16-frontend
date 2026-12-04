import "server-only";

import qs from "qs";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { getSessionToken } from "./session";

export const BASE_URL =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337";

const QUERY_HOME_PAGE = {
  populate: {
    sections: {
      on: {
        "layout.hero-section": {
          populate: {
            image: {
              fields: ["url", "alternativeText"],
            },
            link: true,
          },
        },
      },
    },
  },
};

// ─── Lecturas (públicas) ────────────────────────────

export async function getStrapiData(url: string) {
  console.log("getStrapiData");
  try {
    const response = await fetch(`${BASE_URL}${url}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  } catch (error) {
    console.error("Error fetching Strapi data:", error);
    throw error;
  }
}

export async function getHomePage() {
  "use cache";

  //cacheLife({ expire: 60 * 60 * 1000 }); // Cache for 41 days

  cacheLife("days");
  cacheTag("home-page"); // Tag the cache for this specific page

  const query = qs.stringify(QUERY_HOME_PAGE, { encodeValuesOnly: true });
  const response = await getStrapiData(`/api/home-page?${query}`);
  return response.data;
}

export type Reservation = {
  id: number;
  documentId: string;
  name: string;
  persons: number;
  date: string;
  updatedAt: string;
};

export async function getReservations(): Promise<Reservation[]> {
  "use cache";

  cacheLife("hours"); // Cache for 1 hour
  cacheTag("reservations"); // Tag the cache for this specific page

  const response = await getStrapiData(`/api/reservations?sort=date:asc`);
  return response.data;
}

export async function getReservation(
  documentId: string,
): Promise<Reservation | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("reservations");

  const response = await fetch(
    `${BASE_URL}/api/reservations/${encodeURIComponent(documentId)}`,
  );

  if (response.status === 404) {
    return null; // Return null if the reservation is not found
  }

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const json = await response.json();
  return json.data;
}

// ─── Escrituras (con token) ─────────────────────────

export type ReservationInput = {
  name: string;
  persons: number;
  date: Date;
};

function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
  };
}

export async function createReservationInStrapi(input: ReservationInput) {
  const response = await fetch(`${BASE_URL}/api/reservations`, {
    method: "POST",
    headers: authHeaders(),
    // shortcut: toISOString usa la zona horaria del servidor; vale en local, revisar al desplegar
    body: JSON.stringify({
      data: { ...input, date: input.date.toISOString() },
    }),
  });

  if (!response.ok) {
    throw new Error(`No se pudo crear la reserva (status ${response.status}).`);
  }
}

export async function deleteReservationInStrapi(documentId: string) {
  const response = await fetch(
    `${BASE_URL}/api/reservations/${encodeURIComponent(documentId)}`,
    { method: "DELETE", headers: authHeaders() },
  );

  if (!response.ok) {
    throw new Error(
      `No se pudo borrar la reserva (status ${response.status}).`,
    );
  }
}

export async function updateReservationInStrapi(
  documentId: string,
  input: ReservationInput,
) {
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
    throw new Error(
      `No se pudo actualizar la reserva (status ${response.status}).`,
    );
  }
}

// ─── Autenticación ──────────────────────────────────

export async function loginInStrapi(
  identifier: string,
  password: string,
): Promise<string | null> {
  const response = await fetch(`${BASE_URL}/api/auth/local`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });

  if (response.status === 400) return null; // email o contraseña incorrectos
  if (!response.ok) {
    throw new Error(`No se pudo iniciar sesión (status ${response.status}).`);
  }

  const json = await response.json();
  return json.jwt;
}

export type User = {
  id: number;
  documentId: string;
  username: string;
  email: string;
};


export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = await getSessionToken();
  if (!token) return null;

  const response = await fetch(`${BASE_URL}/api/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  
  if (response.status === 401) return null; // token inválido o expirado
  if (!response.ok) {
    throw new Error(`No se pudo obtener el usuario actual (status ${response.status}).`);
  }

  const user = await response.json();
  return {
    id: user.id,
    documentId: user.documentId,
    username: user.username,
    email: user.email,
  };
});