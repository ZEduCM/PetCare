import { describe, expect, test } from "vitest";
import { UseCaseDriver } from "@/tests/support/drivers/usecase-driver";
import { ConflictError, UnauthorizedError } from "@/usecases/errors";

const driver = new UseCaseDriver();

const ana = { name: " Ana ", email: " Ana@PetCare.com ", password: "petcare123" };

describe("RegisterUser + PostgresUserRepository + ScryptPasswordHasher", { tags: ["RF-01"] }, () => {
  test("grava o usuário normalizado com hash scrypt", async () => {
    const user = await driver.register(ana);

    const { rows } = await driver.query("SELECT name, email, password FROM users WHERE id = $1", [user.id]);
    expect(rows[0]).toMatchObject({ name: "Ana", email: "ana@petcare.com" });
    expect(await driver.hasher.verify("petcare123", rows[0].password)).toBe(true);
  });

  test("detecta e-mail duplicado pelo banco", async () => {
    await driver.register(ana);

    await expect(driver.register({ ...ana, email: "ANA@petcare.com" })).rejects.toThrow(ConflictError);
  });
});

describe("Login + Authenticate + Logout + PostgresSessionRepository", { tags: ["RF-01", "RF-09"] }, () => {
  test("cria uma sessão que autentica o usuário até o logout", async () => {
    const user = await driver.register(ana);

    const { session } = await driver.login("ana@petcare.com", "petcare123");
    expect((await driver.authenticate(session.token))?.id).toBe(user.id);

    await driver.logout(session.token);
    expect(await driver.authenticate(session.token)).toBeNull();
  });

  test("não cria sessão para credenciais erradas", async () => {
    await driver.register(ana);

    await expect(driver.login("ana@petcare.com", "wrong-password")).rejects.toThrow(UnauthorizedError);
    const { rowCount } = await driver.query("SELECT 1 FROM sessions");
    expect(rowCount).toBe(0);
  });
});
