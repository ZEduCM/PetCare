import { beforeEach, describe, expect, test } from "vitest";
import { messages } from "@/messages";
import { anaCredentials, ControllerDriver } from "@/tests/support/drivers/controller-driver";

let driver: ControllerDriver;

beforeEach(async () => {
  driver = new ControllerDriver();
  await driver.signIn();
});

describe("Controllers de autenticação ↔ casos de uso ↔ repositórios", { tags: ["RF-01", "RF-09"] }, () => {
  test("o login devolve a sessão que o adaptador transforma em cookie", async () => {
    const response = await driver.login(anaCredentials);

    expect(response.statusCode).toBe(200);
    expect(response.session).toMatchObject({ token: expect.any(String) });
  });

  test("o logout encerra a sessão usada pelos controllers protegidos", async () => {
    const logout = await driver.logout();

    expect(logout).toEqual({ statusCode: 204, session: null });
    expect(await driver.listPets()).toEqual({
      statusCode: 401,
      body: { message: messages.loginRequired },
    });
  });
});
