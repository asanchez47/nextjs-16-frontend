import { Suspense } from "react";
import { getRestaurantProfile } from "@/lib/dal/restaurant-profiles";
import { getTenantBySlug } from "@/lib/dal/tenants";
import { getTenantSlug } from "@/lib/tenant";

export function Footer() {
  return (
    <footer className="border-t border-gray-200 py-6 text-sm text-muted-foreground">
      <div className="container mx-auto">
        <Suspense fallback={null}>
          <FooterContent />
        </Suspense>
      </div>
    </footer>
  );
}

async function FooterContent() {
  const slug = await getTenantSlug();
  const [tenant, profile] = slug
    ? await Promise.all([getTenantBySlug(slug), getRestaurantProfile(slug)])
    : [null, null];
  const owner = tenant?.name ?? "Rootstack";

  const copyright = (
    <div className="text-center">
      <p>© {await getYear()} {owner}. Todos los derechos reservados.</p>
      <p className="text-xs">Desplegado automáticamente con GitHub Actions</p>
    </div>
  );

  if (!tenant) return copyright;

  return (
    <div className="grid items-center gap-4 text-center md:grid-cols-3">
      <div className="md:text-left">
        <p className="font-semibold text-foreground">{tenant.name}</p>
        {profile?.tagline && <p>{profile.tagline}</p>}
      </div>
      {copyright}
      <address className="not-italic md:text-right">
        {profile?.address && <p>{profile.address}</p>}
        {profile?.phone && (
          <a href={`tel:${profile.phone}`} className="hover:text-primary">
            {profile.phone}
          </a>
        )}
      </address>
    </div>
  );
}

// El año se calcula una vez y se guarda en caché (como hacía el footer antiguo)
async function getYear() {
  "use cache";
  return new Date().getFullYear();
}