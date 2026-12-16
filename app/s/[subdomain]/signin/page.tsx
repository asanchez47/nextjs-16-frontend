import { Suspense } from "react";
import { getTenantBySlug } from "@/lib/dal/tenants";
import { LoginForm } from "./login-form";

export default function SigninPage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">
        Iniciar sesión
        <Suspense fallback={null}>
          <TenantName params={params} />
        </Suspense>
      </h1>
      <LoginForm />
    </div>
  );
}

async function TenantName({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  const tenant = await getTenantBySlug(subdomain);

  if (!tenant) return null;

  return (
    <>
      {" "}en <span className="whitespace-nowrap text-primary">{tenant.name}</span>
    </>
  );
}
