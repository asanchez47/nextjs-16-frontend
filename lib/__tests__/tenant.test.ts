import { headers } from "next/headers";
import { getTenantSlug, tenantFromHost } from "../tenant";

jest.mock("next/headers", () => ({
  headers: jest.fn(),
}));

const mockHeaders = headers as jest.Mock;

describe("tenantFromHost", () => {
  afterEach(() => {
    delete process.env.TENANT_HOST_SUFFIX;
  });

  it("saca el restaurante de un host .localhost con puerto", () => {
    expect(tenantFromHost("restaurante-a.localhost:3001")).toBe("restaurante-a");
  });

  it("devuelve null en localhost sin subdominio", () => {
    expect(tenantFromHost("localhost:3001")).toBeNull();
  });

  it("devuelve null si no hay host", () => {
    expect(tenantFromHost(null)).toBeNull();
  });

  it("usa TENANT_HOST_SUFFIX en producción", () => {
    process.env.TENANT_HOST_SUFFIX = "-rootstack.vercel.app";
    expect(tenantFromHost("restaurante-b-rootstack.vercel.app")).toBe("restaurante-b");
  });

  it("devuelve null en el dominio principal de Vercel", () => {
    process.env.TENANT_HOST_SUFFIX = "-rootstack.vercel.app";
    expect(tenantFromHost("nextjs-16-frontend.vercel.app")).toBeNull();
  });

  it("devuelve null si el host es solo el sufijo", () => {
    process.env.TENANT_HOST_SUFFIX = "-rootstack.vercel.app";
    expect(tenantFromHost("-rootstack.vercel.app")).toBeNull();
  });
});

describe("getTenantSlug", () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it("saca el restaurante del host de la petición", async () => {
    mockHeaders.mockResolvedValue(new Headers({ host: "restaurante-c.localhost:3001" }));
    expect(await getTenantSlug()).toBe("restaurante-c");
  });

  it("devuelve null si la petición no trae host", async () => {
    mockHeaders.mockResolvedValue(new Headers());
    expect(await getTenantSlug()).toBeNull();
  });
});