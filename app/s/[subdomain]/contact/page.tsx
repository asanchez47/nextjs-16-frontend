import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getRestaurantProfile } from "@/lib/dal/restaurant-profiles";
import { getTenantBySlug } from "@/lib/dal/tenants";

export default function ContactPage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  return (
    <div className="container mx-auto py-6">
      <Suspense fallback={<p>Cargando...</p>}>
        <ContactInfo params={params} />
      </Suspense>
    </div>
  );
}

async function ContactInfo({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const [tenant, profile] = await Promise.all([
    getTenantBySlug(subdomain),
    getRestaurantProfile(subdomain),
  ]);

  if (!tenant) notFound();

  return (
    <section className="max-w-2xl">
      <h1 className="text-3xl font-bold">Contacto</h1>

      {!profile ? (
        <p className="mt-4 text-muted-foreground">
          {tenant.name} todavía no ha publicado sus datos de contacto.
        </p>
      ) : (
        <>
          <address className="mt-6 space-y-2 not-italic">
            {profile.address && <p>📍 {profile.address}</p>}
            {profile.phone && (
              <p>
                📞 <a href={`tel:${profile.phone}`} className="text-primary underline">
                  {profile.phone}
                </a>
              </p>
            )}
            {profile.email && (
              <p>
                ✉️ <a href={`mailto:${profile.email}`} className="text-primary underline">
                  {profile.email}
                </a>
              </p>
            )}
          </address>

          {profile.openingHours && (
            <>
              <h2 className="mt-8 text-xl font-semibold">Horario</h2>
              <p className="mt-2 whitespace-pre-line">{profile.openingHours}</p>
            </>
          )}
        </>
      )}
    </section>
  );
}