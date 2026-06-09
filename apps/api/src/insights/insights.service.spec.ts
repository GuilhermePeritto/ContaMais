import { InMemoryPrisma } from "../../test/in-memory-prisma";
import { PrismaService } from "../prisma/prisma.service";
import { ReportsService } from "../reports/reports.service";
import { InsightsService } from "./insights.service";

const ACC = "acc1";
// Mês no passado para evitar a projeção (que só vale para o mês corrente).
const MONTH = "2020-06";
const monthDate = (day: number) => new Date(Date.UTC(2020, 5, day));

function build(txs: Array<Record<string, unknown>>) {
  const db = new InMemoryPrisma();
  db.categoriesData.push({
    id: "c-mercado",
    accountId: ACC,
    name: "Mercado",
    icon: "🛒",
    color: "#0fb98c",
    type: "EXPENSE",
  });
  txs.forEach((t, i) =>
    db.transactionsData.push({
      id: `t${i}`,
      accountId: ACC,
      authorId: "u1",
      createdAt: new Date(),
      categoryId: null,
      ...t,
    }),
  );
  const reports = new ReportsService(db as unknown as PrismaService);
  const service = new InsightsService(reports);
  return service;
}

const ids = (list: Array<{ id: string }>) => list.map((i) => i.id);

describe("InsightsService", () => {
  it("para mês vazio sugere começar", async () => {
    const service = build([]);
    const insights = await service.forMonth(ACC, MONTH);
    expect(ids(insights)).toEqual(["empty"]);
  });

  it("parabeniza por boa poupança e alerta para concentração de gastos", async () => {
    const service = build([
      { type: "INCOME", amountCents: 500000, date: monthDate(5) },
      { type: "EXPENSE", amountCents: 120000, categoryId: "c-mercado", date: monthDate(10) },
    ]);
    const insights = await service.forMonth(ACC, MONTH);
    const found = ids(insights);
    expect(found).toContain("great-savings"); // 76% de poupança
    expect(found).toContain("concentration"); // 100% em uma categoria
  });

  it("alerta quando o mês fecha no negativo (déficit)", async () => {
    const service = build([
      { type: "INCOME", amountCents: 100000, date: monthDate(5) },
      { type: "EXPENSE", amountCents: 150000, categoryId: "c-mercado", date: monthDate(10) },
    ]);
    const insights = await service.forMonth(ACC, MONTH);
    const deficit = insights.find((i) => i.id === "deficit");
    expect(deficit).toBeDefined();
    expect(deficit?.level).toBe("danger");
  });
});
