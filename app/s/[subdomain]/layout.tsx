import type { Metadata } from "next";
import { Suspense } from "react";
import { getTenantBySlug } from "@/lib/dal/tenants";

// Solo colores hexadecimales: este valor se escribe dentro del CSS de la página
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

// El título de la pestaña es el nombre del restaurante
export async function generateMetadata({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}): Promise<Metadata> {
  const { subdomain } = await params;
  const tenant = await getTenantBySlug(subdomain);

  // Sin restaurante: se queda el título del layout raíz
  return tenant ? { title: tenant.name } : {};
}

export default function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ subdomain: string }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <TenantTheme params={params} />
      </Suspense>
      {children}
    </>
  );
}

async function TenantTheme({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const tenant = await getTenantBySlug(subdomain);
  const color = tenant?.primaryColor;

  if (!color || !HEX_COLOR.test(color)) return null;

  return <style>{`:root { --primary: ${color}; --ring: ${color}; }`}</style>;
}
