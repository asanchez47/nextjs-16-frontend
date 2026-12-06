import { headers } from "next/headers";

// shortcut: solo reconoce subdominios de localhost; añadir el dominio real al desplegar
export function tenantFromHost(host: string | null): string | null {
  const hostname = (host ?? "").split(":")[0];
  if (!hostname.endsWith(".localhost")) return null;
  return hostname.slice(0, -".localhost".length);
}

/** El restaurante de la petición actual, sacado de su subdominio, o `null` en el dominio principal. */
export async function getTenantSlug(): Promise<string | null> {
  return tenantFromHost((await headers()).get("host"));
}