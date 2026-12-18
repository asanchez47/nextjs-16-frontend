import { strapi } from "../client";
import { getTenantBySlug } from "../tenants";

// Reemplazamos el cliente axios de Strapi: solo nos importa su método get
jest.mock("../client", () => ({ strapi: { get: jest.fn() } }));
jest.mock("next/cache", () => ({ cacheLife: jest.fn(), cacheTag: jest.fn() }));

const mockGet = strapi.get as jest.Mock;

/** Lo que devuelve axios: el JSON de Strapi va dentro de `data`. */
function strapiResponse(tenants: unknown[]) {
  return { data: { data: tenants } };
}

describe("getTenantBySlug", () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it("pide a Strapi el tenant filtrando por su slug", async () => {
    mockGet.mockResolvedValue(strapiResponse([]));

    await getTenantBySlug("restaurante-a");

    const url = decodeURIComponent(mockGet.mock.calls[0][0]);
    expect(url).toBe("/api/tenants?filters[slug][$eq]=restaurante-a");
  });

  it("devuelve solo los campos que usa la app", async () => {
    mockGet.mockResolvedValue(
      strapiResponse([
        {
          id: 3,
          documentId: "tenant-a",
          name: "Restaurante A",
          slug: "restaurante-a",
          primaryColor: "#ff0000",
          createdAt: "2026-12-01T00:00:00.000Z",
        },
      ]),
    );

    expect(await getTenantBySlug("restaurante-a")).toEqual({
      documentId: "tenant-a",
      name: "Restaurante A",
      slug: "restaurante-a",
      primaryColor: "#ff0000",
    });
  });

  it("pone primaryColor en null si Strapi no lo trae", async () => {
    mockGet.mockResolvedValue(
      strapiResponse([{ documentId: "tenant-b", name: "Restaurante B", slug: "restaurante-b" }]),
    );

    expect(await getTenantBySlug("restaurante-b")).toMatchObject({ primaryColor: null });
  });

  it("devuelve null si no existe ningún restaurante con ese slug", async () => {
    mockGet.mockResolvedValue(strapiResponse([]));

    expect(await getTenantBySlug("no-existe")).toBeNull();
  });
});
