import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";
import { tenantFromHost } from "@/lib/tenant";

// Páginas de un restaurante que se pueden ver sin iniciar sesión
const PUBLIC_TENANT_PATHS = ["/", "/signin", "/contact"];


export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const tenant = tenantFromHost(request.headers.get("host"));

  // 1. /s/... es una ruta interna: nadie entra escribiéndola a mano
  if (pathname.startsWith("/s/")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // En el dominio principal no hay restaurante: no hay nada más que hacer
  if (!tenant) return NextResponse.next();

  // 2. Comprobación rápida de sesión: en un restaurante, lo privado exige cookie
  if (!PUBLIC_TENANT_PATHS.includes(pathname) && !request.cookies.has(SESSION_COOKIE)) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }

  // 3. Todo lo del subdominio se sirve desde la zona de ese restaurante
  return NextResponse.rewrite(new URL(`/s/${tenant}${pathname}`, request.url));
}

export const config = {
  matcher: ["/((?!api|_next|[\\w-]+\\.\\w+).*)"],
};