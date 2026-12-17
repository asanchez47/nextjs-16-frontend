import { requireUser } from "../auth";
import { getTenantBySlug } from "../tenants";
import {
  createReservationInStrapi,
  deleteReservationInStrapi,
  getReservation,
  getReservations,
  updateReservationInStrapi,
} from "../reservations";

// Lo que no es de reservations.ts se reemplaza: sesión, restaurante y la caché de Next
jest.mock("../auth", () => ({ requireUser: jest.fn() }));
jest.mock("../tenants", () => ({ getTenantBySlug: jest.fn() }));
jest.mock("next/cache", () => ({ cacheLife: jest.fn(), cacheTag: jest.fn() }));

const mockRequireUser = requireUser as jest.Mock;
const mockGetTenantBySlug = getTenantBySlug as jest.Mock;
const mockFetch = jest.fn();

const user = { id: 1, documentId: "user-1", tenantSlug: "restaurante-a" };
const reservation = { id: 7, documentId: "res-1", name: "Ana", persons: 2, date: "2026-12-20T20:00:00.000Z" };
const input = { name: "Ana", persons: 2, date: new Date("2026-12-20T20:00:00.000Z") };

/** Una respuesta falsa de Strapi, con la forma de la que devuelve fetch. */
function strapiResponse(data: unknown, status = 200) {
  return { ok: status < 400, status, json: async () => ({ data }) };
}

/** URL y opciones con las que se llamó a fetch la vez número `n`. */
function fetchCall(n = 0) {
  const [url, options] = mockFetch.mock.calls[n];
  return { url: decodeURIComponent(url), options };
}

describe("reservations (DAL)", () => {
  beforeEach(() => {
    global.fetch = mockFetch;
    mockRequireUser.mockResolvedValue(user);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe("getReservations", () => {
    it("pide a Strapi solo las reservas del usuario y de su restaurante", async () => {
      mockFetch.mockResolvedValue(strapiResponse([reservation]));

      expect(await getReservations()).toEqual([reservation]);

      const { url } = fetchCall();
      expect(url).toContain("filters[user][documentId][$eq]=user-1");
      expect(url).toContain("filters[tenant][slug][$eq]=restaurante-a");
    });

    it("lanza un error claro si Strapi falla", async () => {
      mockFetch.mockResolvedValue(strapiResponse(null, 500));

      await expect(getReservations()).rejects.toThrow("No se pudieron cargar las reservas (status 500)");
    });
  });

  describe("getReservation", () => {
    it("devuelve null si la reserva no es del usuario", async () => {
      // Strapi no encuentra nada con los filtros de usuario + restaurante + id
      mockFetch.mockResolvedValue(strapiResponse([]));

      expect(await getReservation("res-de-otro")).toBeNull();
      expect(fetchCall().url).toContain("filters[documentId][$eq]=res-de-otro");
    });
  });

  describe("createReservationInStrapi", () => {
    it("el dueño es el usuario de la sesión y el restaurante es el suyo", async () => {
      mockGetTenantBySlug.mockResolvedValue({ documentId: "tenant-a" });
      mockFetch.mockResolvedValue(strapiResponse(reservation));

      await createReservationInStrapi(input);

      const { options } = fetchCall();
      expect(options.method).toBe("POST");
      expect(JSON.parse(options.body).data).toMatchObject({
        name: "Ana",
        user: { connect: ["user-1"] },
        tenant: { connect: ["tenant-a"] },
      });
    });

    it("no llama a Strapi si el restaurante no existe", async () => {
      mockGetTenantBySlug.mockResolvedValue(null);

      await expect(createReservationInStrapi(input)).rejects.toThrow("Restaurante no encontrado.");
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe("deleteReservationInStrapi", () => {
    it("no borra una reserva ajena", async () => {
      mockFetch.mockResolvedValue(strapiResponse([]));

      await expect(deleteReservationInStrapi("res-de-otro")).rejects.toThrow("Reserva no encontrada");
      // Solo hubo la lectura de comprobación: nunca se mandó el DELETE
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it("borra la reserva si es del usuario", async () => {
      mockFetch
        .mockResolvedValueOnce(strapiResponse([reservation])) // 1.ª llamada: ¿es suya?
        .mockResolvedValueOnce(strapiResponse(null)); // 2.ª llamada: el DELETE

      await deleteReservationInStrapi("res-1");

      const { url, options } = fetchCall(1);
      expect(options.method).toBe("DELETE");
      expect(url).toMatch(/\/api\/reservations\/res-1$/);
    });
  });

  describe("updateReservationInStrapi", () => {
    it("actualiza sin cambiar el dueño", async () => {
      mockFetch
        .mockResolvedValueOnce(strapiResponse([reservation]))
        .mockResolvedValueOnce(strapiResponse(reservation));

      await updateReservationInStrapi("res-1", { ...input, persons: 4 });

      const { options } = fetchCall(1);
      expect(options.method).toBe("PUT");
      const { data } = JSON.parse(options.body);
      expect(data.persons).toBe(4);
      expect(data).not.toHaveProperty("user");
    });
  });
});
