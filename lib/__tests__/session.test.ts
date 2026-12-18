import { cookies } from "next/headers";
import { createSession, deleteSession, getSessionToken, SESSION_COOKIE } from "../session";

jest.mock("next/headers", () => ({
  cookies: jest.fn(),
}));

// El "cookie store" falso que devolverá cookies(): solo espías
const cookieStore = { set: jest.fn(), get: jest.fn(), delete: jest.fn() };

describe("session", () => {
  beforeEach(() => {
    (cookies as jest.Mock).mockResolvedValue(cookieStore);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it("createSession guarda el token en una cookie httpOnly de 10 minutos", async () => {
    await createSession("token-abc");
    expect(cookieStore.set).toHaveBeenCalledWith(
      SESSION_COOKIE,
      "token-abc",
      expect.objectContaining({ httpOnly: true, maxAge: 600 }),
    );
  });

  it("getSessionToken devuelve el token guardado", async () => {
    cookieStore.get.mockReturnValue({ value: "token-abc" });
    expect(await getSessionToken()).toBe("token-abc");
  });

  it("getSessionToken devuelve undefined si no hay sesión", async () => {
    cookieStore.get.mockReturnValue(undefined);
    expect(await getSessionToken()).toBeUndefined();
  });

  it("deleteSession borra la cookie", async () => {
    await deleteSession();
    expect(cookieStore.delete).toHaveBeenCalledWith(SESSION_COOKIE);
  });
});
