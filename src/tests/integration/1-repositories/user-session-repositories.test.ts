import { describe, expect, test } from "vitest";
import { RepositoryDriver } from "@/tests/support/drivers/repository-driver";

const driver = new RepositoryDriver();
const { users, sessions } = driver;

describe("PostgresUserRepository", { tags: ["RF-01"] }, () => {
  test("grava o usuário e o encontra pelo e-mail sem diferenciar maiúsculas", async () => {
    const ana = await driver.createUser("Ana");

    const found = await users.findByEmail("ANA@PetCare.com");

    expect(found?.toJSON()).toEqual(ana.toJSON());
    expect(found?.passwordHash).toBe("salt:hash");
  });

  test("retorna null para e-mail desconhecido", async () => {
    expect(await users.findByEmail("nobody@petcare.com")).toBeNull();
  });

  test("mantém e-mails únicos no banco", async () => {
    await driver.createUser("Ana");

    await expect(driver.createUser("Ana")).rejects.toThrow(/duplicate key/);
  });
});

describe("PostgresSessionRepository", { tags: ["RF-01", "RF-09"] }, () => {
  test("encontra o usuário de uma sessão ativa", async () => {
    const ana = await driver.createUser("Ana");
    await driver.createSession(ana, "token");

    expect((await sessions.findUser("token"))?.id).toBe(ana.id);
  });

  test("ignora sessões expiradas", async () => {
    const ana = await driver.createUser("Ana");
    await driver.createSession(ana, "old-token", new Date("2020-01-01"));

    expect(await sessions.findUser("old-token")).toBeNull();
  });

  test("exclui uma sessão", async () => {
    const ana = await driver.createUser("Ana");
    await driver.createSession(ana, "token");

    await sessions.delete("token");

    expect(await sessions.findUser("token")).toBeNull();
  });

  test("remove as sessões de um usuário excluído", async () => {
    const ana = await driver.createUser("Ana");
    await driver.createSession(ana, "token");

    await driver.query("DELETE FROM users WHERE id = $1", [ana.id]);

    const { rowCount } = await driver.query("SELECT 1 FROM sessions WHERE token = 'token'");
    expect(rowCount).toBe(0);
  });
});
