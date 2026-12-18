import { expect, test } from "@playwright/test";

/** Credenciales del usuario e2e: de .env.local en tu PC, de los secrets en GitHub Actions. */
function credentials() {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;
  // Mejor fallar que saltarse el test: en el pipeline un "skip" pasaría en verde sin probar nada
  if (!email || !password) throw new Error("Faltan E2E_EMAIL y E2E_PASSWORD");
  return { email, password };
}

test("sin sesión, /reservations lleva al login", async ({ page }) => {
  await page.goto("/reservations");

  await expect(page).toHaveURL(/\/signin$/);
  await expect(page.getByRole("button", { name: "Iniciar sesión" })).toBeVisible();
});

test("con contraseña incorrecta no entra y avisa", async ({ page }) => {
  const { email } = credentials();

  await page.goto("/signin");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Contraseña").fill("contraseña-incorrecta");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();

  await expect(page.getByText("Email o contraseña incorrectos.")).toBeVisible();
  await expect(page).toHaveURL(/\/signin$/);
});

test("un usuario inicia sesión, crea una reserva y la borra", async ({ page }) => {
  const { email, password } = credentials();
  // Nombre único por ejecución, para no confundirla con reservas de ejecuciones anteriores
  const name = `E2E ${Date.now()}`;

  await test.step("iniciar sesión", async () => {
    await page.goto("/signin");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Contraseña").fill(password);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/\/reservations$/);
  });

  await test.step("crear una reserva", async () => {
    await page.getByLabel("Nombre:").fill(name);
    await page.getByLabel("Número de personas:").fill("2");
    await page.getByLabel("Fecha:").fill("2030-01-15T20:00");
    await page.getByRole("button", { name: "Crear Reserva" }).click();

    await expect(page.getByText("Reserva creada con éxito.")).toBeVisible();
    await expect(page.getByRole("link", { name })).toBeVisible();
  });

  await test.step("borrar la reserva", async () => {
    await page.getByRole("button", { name: `Eliminar reserva de ${name}` }).click();

    await expect(page.getByRole("link", { name })).toHaveCount(0);
  });
});
