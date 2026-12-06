import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser, getTenantBySlug } from "@/lib/strapi";
import { Button } from "@/components/ui/button";
import { logout } from "@/app/(auth)/actions";
import { getTenantSlug } from "@/lib/tenant";

export function Header() {
  return (
    <header className="border-b border-gray-200 py-4">
      <div className="container mx-auto flex items-center justify-between">
        <Suspense
          fallback={<span className="text-2xl font-bold">Rootstack App</span>}
        >
          <SiteTitle />
        </Suspense>
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function UserMenu() {
  // En el dominio principal no hay sesión: siempre se entra desde un restaurante
  if (!(await getTenantSlug())) return null;

  const user = await getCurrentUser();

  if (!user) {
    return (
      <Link href="/signin" className="underline">
        Iniciar sesión
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <p>Hola, {user.username}</p>
      <form action={logout}>
        <Button type="submit" variant="outline" size="sm">
          Cerrar sesión
        </Button>
      </form>
    </div>
  );
}

async function SiteTitle() {
  const slug = await getTenantSlug();
  const tenant = slug ? await getTenantBySlug(slug) : null;

  return (
    <Link href="/" className="text-2xl font-bold">
      {tenant?.name ?? "Rootstack App"}
    </Link>
  );
}
