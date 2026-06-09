import { BadRequestException } from "@nestjs/common";
import { InMemoryPrisma } from "../../test/in-memory-prisma";
import { PrismaService } from "../prisma/prisma.service";
import { ReportsService } from "./reports.service";

const ACC = "acc1";

function seed() {
  const db = new InMemoryPrisma();
  db.categoriesData.push(
    { id: "c-mercado", accountId: ACC, name: "Mercado", icon: "🛒", color: "#0fb98c", type: "EXPENSE" },
    { id: "c-lazer", accountId: ACC, name: "Lazer", icon: "🎉", color: "#f0506e", type: "EXPENSE" },
  );
  const tx = (over: Record<string, unknown>) =>
    db.transactionsData.push({
      id: `t${db.transactionsData.length + 1}`,
      accountId: ACC,
      authorId: "u1",
      createdAt: new Date(),
      categoryId: null,
      ...over,
    });

  // junho/2026
  tx({ type: "INCOME", amountCents: 500000, date: new Date(Date.UTC(2026, 5, 5)) });
  tx({ type: "EXPENSE", amountCents: 120000, categoryId: "c-mercado", date: new Date(Date.UTC(2026, 5, 10)) });
  tx({ type: "EXPENSE", amountCents: 80000, categoryId: "c-lazer", date: new Date(Date.UTC(2026, 5, 12)) });
  // maio/2026 (mês anterior)
  tx({ type: "INCOME", amountCents: 500000, date: new Date(Date.UTC(2026, 4, 5)) });
  tx({ type: "EXPENSE", amountCents: 100000, categoryId: "c-mercado", date: new Date(Date.UTC(2026, 4, 10)) });

  const service = new ReportsService(db as unknown as PrismaService);
  return { db, service };
}

describe("ReportsService", () => {
  it("calcula o resumo do mês (receita, despesa, saldo, poupança)", async () => {
    const { service } = seed();
    const s = await service.summary(ACC, "2026-06");

    expect(s.incomeCents).toBe(500000);
    expect(s.expenseCents).toBe(200000);
    expect(s.balanceCents).toBe(300000);
    expect(s.savingsRate).toBe(60);
    expect(s.transactionCount).toBe(3);
  });

  it("agrupa despesas por categoria com participação (%)", async () => {
    const { service } = seed();
    const s = await service.summary(ACC, "2026-06");

    expect(s.byCategory).toHaveLength(2);
    expect(s.byCategory[0]).toMatchObject({ name: "Mercado", totalCents: 120000, share: 60 });
    expect(s.byCategory[1]).toMatchObject({ name: "Lazer", totalCents: 80000, share: 40 });
  });

  it("retorna savingsRate null quando não há renda", async () => {
    const { service } = seed();
    const s = await service.summary(ACC, "2026-03"); // mês vazio
    expect(s.transactionCount).toBe(0);
    expect(s.savingsRate).toBe(null);
  });

  it("compara com o mês anterior calculando variações", async () => {
    const { service } = seed();
    const c = await service.comparison(ACC, "2026-06");

    expect(c.current.expenseCents).toBe(200000);
    expect(c.previous.expenseCents).toBe(100000);
    expect(c.deltas.expensePct).toBe(100); // dobrou
    expect(c.deltas.incomePct).toBe(0);
    expect(c.deltas.balanceCents).toBe(-100000);
  });

  it("valida o formato da competência", async () => {
    const { service } = seed();
    await expect(service.summary(ACC, "2026/06")).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
