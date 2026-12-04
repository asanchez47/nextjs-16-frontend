import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/strapi";
import { Button } from "@/components/ui/button";
import { logout } from "@/app/(auth)/actions";

export function Header() {
  return (
    <header className="border-b border-gray-200 py-4">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold">
          Rootstack App
        </Link>
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function UserMenu() {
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