import Image from "next/image";                                 
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/dal/auth";
import { getRestaurantProfile } from "@/lib/dal/restaurant-profiles";
import { getTenantBySlug } from "@/lib/dal/tenants";
import { Button } from "@/components/ui/button";
import { NavLinks } from "@/components/nav-links";              
import { logout } from "@/app/(auth)/actions";
import { getTenantSlug } from "@/lib/tenant";

export function Header() {
  return (
    <header className="border-b border-gray-200 py-4">
      <div className="container mx-auto flex items-center justify-between gap-6">  {/* ← CAMBIA: gap-6 */}
        <Suspense
          fallback={<span className="text-2xl font-bold">Rootstack App</span>}
        >
          <SiteTitle />
        </Suspense>
        <Suspense fallback={null}>                              
          <TenantNav />
        </Suspense>
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

// ← NUEVO: el menú solo existe dentro de un restaurante
async function TenantNav() {
  if (!(await getTenantSlug())) return null;
  return <NavLinks />;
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

// ← CAMBIA: ahora también pide el perfil para pintar el logo
async function SiteTitle() {
  const slug = await getTenantSlug();
  const [tenant, profile] = slug
    ? await Promise.all([getTenantBySlug(slug), getRestaurantProfile(slug)])
    : [null, null];

  return (
    <Link href="/" className="flex items-center gap-3 text-2xl font-bold">
      {profile?.logoUrl && (
        <Image
          src={profile.logoUrl}
          alt=""
          width={40}
          height={40}
          unoptimized
          className="size-10 object-contain"
        />
      )}
      {tenant?.name ?? "Rootstack App"}
    </Link>
  );
}