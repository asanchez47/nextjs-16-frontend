import "server-only";

import qs from "qs";
import { cacheLife, cacheTag } from "next/cache";
import { BASE_URL, strapi } from "./client";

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
