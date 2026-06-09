import { ConflictException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InMemoryPrisma } from "../../test/in-memory-prisma";
import { PrismaService } from "../prisma/prisma.service";
import { AuthService } from "./auth.service";

function makeService() {
  const db = new InMemoryPrisma();
  const jwt = new JwtService({ secret: "test-secret" });
  const service = new AuthService(db as unknown as PrismaService, jwt);
  return { service, db, jwt };
}

describe("AuthService", () => {
  it("registra usuário, abre a primeira conta (OWNER) com categorias", async () => {
    const { service, db } = makeService();

    const res = await service.register({
      name: "Ana",
      email: "Ana@Email.com",
      password: "123456",
      accountName: "Casa",
    });

    expect(res.token).toBeTruthy();
    expect(res.user.email).toBe("ana@email.com"); // normalizado
    expect(db.accountsData).toHaveLength(1);
    expect(db.accountsData[0].name).toBe("Casa");
    expect(db.membersData[0]).toMatchObject({ role: "OWNER" });
    expect(db.categoriesData.length).toBeGreaterThan(0); // categorias padrão
  });

  it("usa 'Pessoal' como nome de conta quando não informado", async () => {
    const { service, db } = makeService();
    await service.register({ name: "Ana", email: "a@x.com", password: "123456" });
    expect(db.accountsData[0].name).toBe("Pessoal");
  });

  it("impede cadastro com e-mail já existente", async () => {
    const { service } = makeService();
    await service.register({ name: "Ana", email: "a@x.com", password: "123456" });
    await expect(
      service.register({ name: "Outra", email: "a@x.com", password: "123456" }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it("faz login com a senha correta", async () => {
    const { service } = makeService();
    await service.register({ name: "Ana", email: "a@x.com", password: "segredo" });

    const res = await service.login("a@x.com", "segredo");
    expect(res.token).toBeTruthy();
    expect(res.user.name).toBe("Ana");
  });

  it("rejeita login com senha incorreta", async () => {
    const { service } = makeService();
    await service.register({ name: "Ana", email: "a@x.com", password: "segredo" });
    await expect(service.login("a@x.com", "errada")).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it("rejeita login de usuário inexistente", async () => {
    const { service } = makeService();
    await expect(
      service.login("ninguem@x.com", "x"),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
