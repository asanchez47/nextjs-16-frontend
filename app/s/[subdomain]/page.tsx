import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTenantBySlug } from "@/lib/strapi";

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
  const tenant = await getTenantBySlug(subdomain);

  if (!tenant) notFound();

  return (
    <>
      <h1 className="text-3xl font-bold">{tenant.name}</h1>
      <p className="mt-2 text-gray-600">
        Bienvenido a las reservas de {tenant.name}.
      </p>
    </>
  );
}