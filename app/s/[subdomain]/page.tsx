import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { getRestaurantProfile } from "@/lib/dal/restaurant-profiles";
import { getTenantBySlug } from "@/lib/dal/tenants";

export default function TenantPage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  return (
    <div className="container mx-auto py-6">
      <Suspense fallback={<p>Cargando...</p>}>
        <TenantHome params={params} />
      </Suspense>
    </div>
  );
}

async function TenantHome({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  // Las dos consultas a la vez: ninguna necesita el resultado de la otra
  const [tenant, profile] = await Promise.all([
    getTenantBySlug(subdomain),
    getRestaurantProfile(subdomain),
  ]);

  if (!tenant) notFound();

  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-bold">{tenant.name}</h1>
      <p className="mt-2 text-xl text-primary">
        {profile?.tagline ?? `Bienvenido a ${tenant.name}`}
      </p>
      {profile?.description && (
        <p className="mt-6 leading-relaxed text-muted-foreground">
          {profile.description}
        </p>
      )}
      <div className="mt-8 flex gap-3">
        <Link href="/reservations" className={buttonVariants()}>
          Reservar mesa
        </Link>
        <Link href="/contact" className={buttonVariants({ variant: "outline" })}>
          Ver contacto
        </Link>
      </div>
    </section>
  );
}
