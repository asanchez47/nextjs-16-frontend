import "server-only";

import qs from "qs";
import { cacheLife, cacheTag } from "next/cache";
import { strapi } from "./client";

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
  // Con axios: el cliente pone la dirección y el token, y lanza el error solo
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
