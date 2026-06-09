import { BadRequestException, Injectable } from "@nestjs/common";
import { isValidMonth, monthRange, previousMonth } from "../common/month";
import { PrismaService } from "../prisma/prisma.service";

export interface CategoryBreakdown {
  categoryId: string | null;
  name: string;
  icon: string;
  color: string;
  totalCents: number;
  share: number;
}

export interface MonthlySummary {
  month: string;
  incomeCents: number;
  expenseCents: number;
  balanceCents: number;
  savingsRate: number | null;
  transactionCount: number;
  byCategory: CategoryBreakdown[];
}

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(accountId: string, month: string): Promise<MonthlySummary> {
    if (!isValidMonth(month))
      throw new BadRequestException("Competência inválida (use YYYY-MM)");

    const { start, end } = monthRange(month);
    const rows = await this.prisma.transaction.findMany({
      where: { accountId, date: { gte: start, lt: end } },
      include: { category: true },
    });

    let incomeCents = 0;
    let expenseCents = 0;
    const byCat = new Map<string, CategoryBreakdown>();

    for (const tx of rows) {
      if (tx.type === "INCOME") {
        incomeCents += tx.amountCents;
        continue;
      }
      expenseCents += tx.amountCents;
      const key = tx.categoryId ?? "__none__";
      const existing = byCat.get(key);
      if (existing) {
        existing.totalCents += tx.amountCents;
      } else {
        byCat.set(key, {
          categoryId: tx.categoryId,
          name: tx.category?.name ?? "Sem categoria",
          icon: tx.category?.icon ?? "🏷️",
          color: tx.category?.color ?? "#8a97a8",
          totalCents: tx.amountCents,
          share: 0,
        });
      }
    }

    const byCategory = [...byCat.values()]
      .map((c) => ({
        ...c,
        share: expenseCents > 0 ? Math.round((c.totalCents / expenseCents) * 100) : 0,
      }))
      .sort((a, b) => b.totalCents - a.totalCents);

    const balanceCents = incomeCents - expenseCents;

    return {
      month,
      incomeCents,
      expenseCents,
      balanceCents,
      savingsRate:
        incomeCents > 0 ? Math.round((balanceCents / incomeCents) * 100) : null,
      transactionCount: rows.length,
      byCategory,
    };
  }

  async comparison(accountId: string, month: string) {
    const current = await this.summary(accountId, month);
    const previous = await this.summary(accountId, previousMonth(month));

    return {
      current,
      previous,
      deltas: {
        incomePct: pctChange(current.incomeCents, previous.incomeCents),
        expensePct: pctChange(current.expenseCents, previous.expenseCents),
        balanceCents: current.balanceCents - previous.balanceCents,
      },
    };
  }
}
