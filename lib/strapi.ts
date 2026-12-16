import "server-only";

import qs from "qs";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { getSessionToken } from "./session";
import { redirect } from "next/navigation";
import { getTenantSlug } from "./tenant";
import axios from "axios";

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

/**
 * Contenido de la home (título, descripción y secciones). Es público.
 *
 * Se guarda en caché un día con la etiqueta `home-page`: los cambios hechos
 * en el panel de Strapi pueden tardar hasta un día en verse.
 */
export async function getHomePage() {
  "use cache";

  //cacheLife({ expire: 60 * 60 * 1000 }); // Cache for 41 days

  cacheLife("days");
  cacheTag("home-page"); // Tag the cache for this specific page

  const query = qs.stringify(QUERY_HOME_PAGE, { encodeValuesOnly: true });
  const response = await getStrapiData(`/api/home-page?${query}`);
  return response.data;
}


// ─── Reservas: lecturas (solo las del usuario) ──────

export type Reservation = {
  id: number;
  documentId: string;
  name: string;
  persons: number;
  date: string;
  updatedAt: string;
};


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
  documentId: string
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

// ─── Reservas: escrituras ───────────────────────────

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
    throw new Error(
      `No se pudo borrar la reserva (status ${response.status}).`,
    );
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
    throw new Error(
      `No se pudo actualizar la reserva (status ${response.status}).`,
    );
  }
}

// ─── Autenticación ──────────────────────────────────

/**
 * Comprueba el email (o usuario) y la contraseña con Strapi.
 *
 * @returns El token JWT del usuario, o `null` si los datos son incorrectos
 *   o si el usuario no pertenece al restaurante de esta dirección. No distingue
 *   entre esos casos, para no revelar qué cuentas existen ni qué contraseñas son válidas.
 * @throws Si Strapi falla por otro motivo (caído, demasiados intentos…).
 */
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

  // Solo puede entrar en el restaurante al que pertenece
  const tenantSlug = await getTenantSlug();
  const userTenantSlug = await fetchUserTenantSlug(json.user.id);
  if (!tenantSlug || userTenantSlug !== tenantSlug) return null;

  return json.jwt;
}

export type User = {
  id: number;
  documentId: string;
  username: string;
  email: string;
  tenantSlug: string | null;
};


/**
 * Usuario conectado, verificado con Strapi a partir de la cookie de sesión.
 *
 * Devuelve `null` si no hay cookie o si el token es falso o está caducado.
 * Solo pregunta a Strapi una vez por petición (gracias a `cache` de React).
 * No redirige: para exigir sesión, usa las funciones de reservas.
 */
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
    tenantSlug: await fetchUserTenantSlug(user.id),
  };
});

async function fetchUserTenantSlug(userId: number): Promise<string | null> {
  const response = await fetch(`${BASE_URL}/api/users/${userId}?populate=tenant`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error(`No se pudo cargar el restaurante del usuario (status ${response.status}).`);
  }

  const user = await response.json();
  return user.tenant?.slug ?? null;
}

async function requireUser(): Promise<User & { tenantSlug: string }> {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  const tenantSlug = await getTenantSlug();
  if (!tenantSlug || user.tenantSlug !== tenantSlug) redirect("/signin");

  return { ...user, tenantSlug };
}


// ─── Tenants ────────────────────────────────────────

export type Tenant = {
  documentId: string;
  name: string;
  slug: string;
  primaryColor: string | null;
};

/**
 * Busca un tenant (un restaurante) por su slug, que es el subdominio.
 *
 * @returns El tenant, o `null` si no existe ninguno con ese slug.
 */
export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("tenants");

  const query = qs.stringify(
    { filters: { slug: { $eq: slug } } },
    { encodeValuesOnly: true },
  );
  // DESPUÉS (con axios): el cliente pone la dirección y el token, y lanza el error solo
  const response = await strapi.get(`/api/tenants?${query}`);

  // response.data = el JSON ya leído por axios · .data = donde Strapi mete sus resultados
  const tenant = response.data.data[0];
  return tenant
    ? { 
        documentId: tenant.documentId, 
        name: tenant.name, 
        slug: tenant.slug, 
        primaryColor: tenant.primaryColor ?? null,
      }
    : null;
}

// ANTES (con fetch), guardado para comparar con la versión con axios de arriba:
//
// export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
//   "use cache";
//   cacheLife("hours");
//   cacheTag("tenants");
//
//   const query = qs.stringify(
//     { filters: { slug: { $eq: slug } } },
//     { encodeValuesOnly: true },
//   );
//   const response = await fetch(`${BASE_URL}/api/tenants?${query}`, {
//     headers: authHeaders(),            // ← el token, en cada llamada
//   });
//   if (!response.ok) {                  // ← fetch NO lanza error con 400/404/500: hay que mirarlo a mano
//     throw new Error(`No se pudo cargar el tenant (status ${response.status}).`);
//   }
//
//   const json = await response.json();  // ← hay que convertir la respuesta a JSON a mano
//   const tenant = json.data[0];
//   return tenant
//     ? { documentId: tenant.documentId, name: tenant.name, slug: tenant.slug }
//     : null;
// }

// axios.create crea un axios propio para Strapi con valores por defecto: cada petición
// hecha con `strapi` ya lleva la dirección (baseURL) y el token de la app (headers).
// Sin `export`: lleva el token, así que solo se usa dentro de la DAL.
const strapi = axios.create({
  baseURL: BASE_URL,
  headers: { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` },
});


// ─── Perfiles de restaurante ────────────────────────

export type RestaurantProfile = {
  tagline: string | null;
  description: string | null;
  logoUrl: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  openingHours: string | null;
};

/**
 * Busca el perfil público de un restaurante (textos de Inicio y datos de Contacto).
 *
 * @param slug El slug del tenant, que es el subdominio.
 * @returns El perfil, o `null` si el restaurante no tiene perfil.
 */
export async function getRestaurantProfile(
  slug: string,
): Promise<RestaurantProfile | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("restaurant-profiles");

  const query = qs.stringify(
    {
      filters: { tenant: { slug: { $eq: slug } } },
      populate: { logo: { fields: ["url"] } },
    },
    { encodeValuesOnly: true },
  );
  const response = await strapi.get(`/api/restaurant-profiles?${query}`);

  const profile = response.data.data[0];
  if (!profile) return null;

  return {
    tagline: profile.tagline ?? null,
    description: profile.description ?? null,
    // Strapi devuelve la URL del archivo sin dominio ("/uploads/logo.png")
    logoUrl: profile.logo ? `${BASE_URL}${profile.logo.url}` : null,
    address: profile.address ?? null,
    phone: profile.phone ?? null,
    email: profile.email ?? null,
    openingHours: profile.openingHours ?? null,
  };
}