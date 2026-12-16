import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { getSessionToken } from "@/lib/session";
import { getTenantSlug } from "@/lib/tenant";
import { BASE_URL, authHeaders } from "./client";

export type User = {
  id: number;
  documentId: string;
  username: string;
  email: string;
  tenantSlug: string | null;
};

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

/**
 * Usuario conectado, verificado con Strapi a partir de la cookie de sesión.
 *
 * Devuelve `null` si no hay cookie o si el token es falso o está caducado.
 * Solo pregunta a Strapi una vez por petición (gracias a `cache` de React).
 * No redirige: para exigir sesión, usa `requireUser`.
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

/**
 * Exige un usuario conectado que pertenezca al restaurante de esta dirección.
 *
 * Redirige a `/signin` si no hay sesión o si el usuario es de otro restaurante.
 */
export async function requireUser(): Promise<User & { tenantSlug: string }> {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");

  const tenantSlug = await getTenantSlug();
  if (!tenantSlug || user.tenantSlug !== tenantSlug) redirect("/signin");

  return { ...user, tenantSlug };
}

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
