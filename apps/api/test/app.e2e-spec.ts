import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";
import { InMemoryPrisma } from "./in-memory-prisma";

/**
 * Fluxo ponta a ponta pela camada HTTP: criar conta → login → lançar →
 * relatório/insights, + colaboração (convite por e-mail e por link).
 * Persistência é um fake em memória.
 */
describe("Fluxo ContaMais (e2e)", () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(new InMemoryPrisma())
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    http = request(app.getHttpServer());
  });

  afterAll(async () => app.close());

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
  const today = () => new Date().toISOString().slice(0, 10);
  const month = () => new Date().toISOString().slice(0, 7);

  let anaToken: string;
  let beToken: string;
  let crisToken: string;
  let casaId: string;
  let expenseCatId: string;

  it("rejeita acesso sem token (401)", async () => {
    await http.get("/accounts").expect(401);
  });

  it("Ana cria conta (registro abre a conta 'Casa')", async () => {
    const res = await http
      .post("/auth/register")
      .send({
        name: "Ana",
        email: "ana@e2e.app",
        password: "123456",
        accountName: "Casa",
      })
      .expect(201);
    anaToken = res.body.token;
    expect(res.body.user.email).toBe("ana@e2e.app");
  });

  it("não permite e-mail duplicado (409)", async () => {
    await http
      .post("/auth/register")
      .send({ name: "Xavier", email: "ana@e2e.app", password: "123456" })
      .expect(409);
  });

  it("Ana faz login", async () => {
    const res = await http
      .post("/auth/login")
      .send({ email: "ana@e2e.app", password: "123456" })
      .expect(200);
    anaToken = res.body.token;
  });

  it("lista as contas de Ana (Casa, como dona)", async () => {
    const res = await http.get("/accounts").set(auth(anaToken)).expect(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ name: "Casa", role: "OWNER" });
    casaId = res.body[0].id;
  });

  it("lista as categorias padrão da conta", async () => {
    const res = await http
      .get(`/accounts/${casaId}/categories`)
      .set(auth(anaToken))
      .expect(200);
    expect(res.body.length).toBeGreaterThan(0);
    expenseCatId = res.body.find((c: any) => c.type === "EXPENSE").id;
  });

  it("Ana lança uma entrada e uma saída", async () => {
    await http
      .post(`/accounts/${casaId}/transactions`)
      .set(auth(anaToken))
      .send({ description: "Salário", amountCents: 500000, type: "INCOME", date: today() })
      .expect(201);
    await http
      .post(`/accounts/${casaId}/transactions`)
      .set(auth(anaToken))
      .send({
        description: "Mercado",
        amountCents: 120000,
        type: "EXPENSE",
        date: today(),
        categoryId: expenseCatId,
      })
      .expect(201);
  });

  it("recusa categoria de tipo incompatível (400)", async () => {
    await http
      .post(`/accounts/${casaId}/transactions`)
      .set(auth(anaToken))
      .send({
        description: "X",
        amountCents: 100,
        type: "INCOME",
        date: today(),
        categoryId: expenseCatId,
      })
      .expect(400);
  });

  it("resumo do mês com saldo correto", async () => {
    const res = await http
      .get(`/accounts/${casaId}/reports/summary?month=${month()}`)
      .set(auth(anaToken))
      .expect(200);
    expect(res.body).toMatchObject({
      incomeCents: 500000,
      expenseCents: 120000,
      balanceCents: 380000,
      savingsRate: 76,
    });
  });

  it("gera insights do mês", async () => {
    const res = await http
      .get(`/accounts/${casaId}/insights?month=${month()}`)
      .set(auth(anaToken))
      .expect(200);
    expect(res.body.some((i: any) => i.id === "great-savings")).toBe(true);
  });

  // ---------- colaboração ----------

  it("Bê e Cris se cadastram", async () => {
    const be = await http
      .post("/auth/register")
      .send({ name: "Bê", email: "be@e2e.app", password: "123456" })
      .expect(201);
    beToken = be.body.token;
    const cris = await http
      .post("/auth/register")
      .send({ name: "Cris", email: "cris@e2e.app", password: "123456" })
      .expect(201);
    crisToken = cris.body.token;
  });

  it("Bê (não-membro) não acessa a conta Casa (403)", async () => {
    await http
      .get(`/accounts/${casaId}/transactions`)
      .set(auth(beToken))
      .expect(403);
  });

  it("Ana convida Bê por e-mail; Bê vê e aceita; passa a participar", async () => {
    await http
      .post(`/accounts/${casaId}/invites`)
      .set(auth(anaToken))
      .send({ email: "be@e2e.app" })
      .expect(201);

    const pending = await http
      .get("/invites/pending")
      .set(auth(beToken))
      .expect(200);
    expect(pending.body).toHaveLength(1);
    expect(pending.body[0].accountName).toBe("Casa");

    await http
      .post(`/invites/${pending.body[0].id}/accept`)
      .set(auth(beToken))
      .expect(201);

    // agora Bê acessa e lança na conta compartilhada
    await http
      .post(`/accounts/${casaId}/transactions`)
      .set(auth(beToken))
      .send({ description: "Conta de luz", amountCents: 15000, type: "EXPENSE", date: today() })
      .expect(201);

    const accounts = await http.get("/accounts").set(auth(beToken)).expect(200);
    expect(accounts.body.map((a: any) => a.name).sort()).toEqual(["Casa", "Pessoal"]);
  });

  it("Ana convida Cris e ele aceita pelo LINK (token)", async () => {
    const invite = await http
      .post(`/accounts/${casaId}/invites`)
      .set(auth(anaToken))
      .send({ email: "cris@e2e.app" })
      .expect(201);
    const token = invite.body.token;
    expect(token).toBeTruthy();

    const joined = await http
      .post("/invites/accept-by-token")
      .set(auth(crisToken))
      .send({ token })
      .expect(201);
    expect(joined.body.members.map((m: any) => m.name).sort()).toEqual([
      "Ana",
      "Bê",
      "Cris",
    ]);
  });

  it("Cris pode criar sua própria conta separada", async () => {
    const res = await http
      .post("/accounts")
      .set(auth(crisToken))
      .send({ name: "Carro", icon: "🚗" })
      .expect(201);
    expect(res.body).toMatchObject({ name: "Carro", role: "OWNER" });
  });
});
