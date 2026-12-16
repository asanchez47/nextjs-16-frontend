import { headers } from "next/headers";

/**
 * Saca el restaurante del host: "restaurante-a.localhost" o, en producción,
 * "restaurante-a" + TENANT_HOST_SUFFIX (p. ej. "-rootstack.vercel.app").
 */
export function tenantFromHost(host: string | null): string | null {
  const hostname = (host ?? "").split(":")[0];
  for (const suffix of [".localhost", process.env.TENANT_HOST_SUFFIX]) {
    if (suffix && hostname.endsWith(suffix) && hostname.length > suffix.length) {
      return hostname.slice(0, -suffix.length);
    }
  }
  return null;
}

/** El restaurante de la petición actual, sacado de su subdominio, o `null` en el dominio principal. */
export async function getTenantSlug(): Promise<string | null> {
  return tenantFromHost((await headers()).get("host"));
}