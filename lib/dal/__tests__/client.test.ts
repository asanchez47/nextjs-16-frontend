import { authHeaders, BASE_URL, mediaUrl } from "../client";

describe("mediaUrl", () => {
  it("añade la dirección de Strapi a las rutas locales", () => {
    expect(mediaUrl("/uploads/logo.png")).toBe(`${BASE_URL}/uploads/logo.png`);
  });

  it("deja igual las URLs completas de Cloudinary", () => {
    const url = "https://res.cloudinary.com/demo/image/upload/logo.png";
    expect(mediaUrl(url)).toBe(url);
  });
});

describe("authHeaders", () => {
  const originalToken = process.env.STRAPI_API_TOKEN;

  afterEach(() => {
    process.env.STRAPI_API_TOKEN = originalToken;
  });

  it("manda el token de la app como Bearer", () => {
    process.env.STRAPI_API_TOKEN = "token-de-prueba";
    expect(authHeaders()).toEqual({
      "Content-Type": "application/json",
      Authorization: "Bearer token-de-prueba",
    });
  });
});
