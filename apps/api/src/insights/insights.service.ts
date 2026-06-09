import { Injectable } from "@nestjs/common";
import { monthRange } from "../common/month";
import { ReportsService } from "../reports/reports.service";
import { formatCents } from "./format";

export type InsightLevel = "good" | "info" | "warning" | "danger";

export interface Insight {
  id: string;
  level: InsightLevel;
  title: string;
  description: string;
  icon: string;
}

@Injectable()
export class InsightsService {
  constructor(private readonly reports: ReportsService) {}

  async forMonth(accountId: string, month: string): Promise<Insight[]> {
    const { current, previous, deltas } = await this.reports.comparison(
      accountId,
      month,
    );
    const insights: Insight[] = [];

    // 0. Mês vazio
    if (current.transactionCount === 0) {
      insights.push({
        id: "empty",
        level: "info",
        icon: "👋",
        title: "Vamos começar?",
        description:
          "Ainda não há lançamentos neste mês. Adicione suas entradas e saídas para liberar análises e comparações.",
      });
      return insights;
    }

    // 1. Taxa de poupança
    if (current.savingsRate !== null) {
      if (current.balanceCents < 0) {
        insights.push({
          id: "deficit",
          level: "danger",
          icon: "🚨",
          title: "Vocês gastaram mais do que ganharam",
          description: `O saldo do mês está negativo em ${formatCents(
            Math.abs(current.balanceCents),
          )}. Vale revisar as maiores despesas.`,
        });
      } else if (current.savingsRate >= 20) {
        insights.push({
          id: "great-savings",
          level: "good",
          icon: "🌟",
          title: `Poupança de ${current.savingsRate}% da renda`,
          description: `Excelente! Vocês guardaram ${formatCents(
            current.balanceCents,
          )} este mês. Continuem assim.`,
        });
      } else if (current.savingsRate < 10) {
        insights.push({
          id: "low-savings",
          level: "warning",
          icon: "⚠️",
          title: "Margem apertada",
          description: `A poupança foi de apenas ${current.savingsRate}% da renda. Sobrou pouco para imprevistos.`,
        });
      }
    }

    // 2. Crescimento de despesas vs. mês anterior
    if (deltas.expensePct !== null && previous.expenseCents > 0) {
      if (deltas.expensePct >= 15) {
        insights.push({
          id: "expense-up",
          level: "warning",
          icon: "📈",
          title: `Despesas ${deltas.expensePct}% acima do mês passado`,
          description: `Vocês gastaram ${formatCents(
            current.expenseCents - previous.expenseCents,
          )} a mais que em ${previous.month}.`,
        });
      } else if (deltas.expensePct <= -15) {
        insights.push({
          id: "expense-down",
          level: "good",
          icon: "📉",
          title: `Despesas ${Math.abs(deltas.expensePct)}% menores`,
          description: `Vocês economizaram ${formatCents(
            previous.expenseCents - current.expenseCents,
          )} em relação ao mês anterior. Ótimo controle!`,
        });
      }
    }

    // 3. Concentração de gastos numa categoria
    const top = current.byCategory[0];
    if (top && top.share >= 40) {
      insights.push({
        id: "concentration",
        level: "warning",
        icon: top.icon,
        title: `${top.share}% dos gastos em ${top.name}`,
        description: `${formatCents(
          top.totalCents,
        )} foram para ${top.name}. Uma categoria está concentrando boa parte do orçamento.`,
      });
    } else if (top) {
      insights.push({
        id: "top-category",
        level: "info",
        icon: top.icon,
        title: `Maior gasto: ${top.name}`,
        description: `${formatCents(top.totalCents)} (${top.share}% das despesas) foram para ${top.name}.`,
      });
    }

    // 4. Queda de renda
    if (deltas.incomePct !== null && deltas.incomePct <= -10) {
      insights.push({
        id: "income-down",
        level: "warning",
        icon: "💸",
        title: `Renda ${Math.abs(deltas.incomePct)}% menor`,
        description: `A renda caiu ${formatCents(
          previous.incomeCents - current.incomeCents,
        )} frente ao mês anterior. Atenção ao planejamento.`,
      });
    }

    // 5. Projeção (só para o mês corrente): ritmo de gastos
    const projection = this.projection(month, current.expenseCents);
    if (projection) insights.push(projection);

    return insights;
  }

  /** Projeta o total de despesas do mês com base no ritmo até hoje. */
  private projection(month: string, expenseSoFar: number): Insight | null {
    const now = new Date();
    const currentMonth = `${now.getUTCFullYear()}-${String(
      now.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    if (month !== currentMonth || expenseSoFar === 0) return null;

    const { end } = monthRange(month);
    const daysInMonth = new Date(
      end.getUTCFullYear(),
      end.getUTCMonth(),
      0,
    ).getUTCDate();
    const dayOfMonth = now.getUTCDate();
    if (dayOfMonth >= daysInMonth) return null;

    const projected = Math.round((expenseSoFar / dayOfMonth) * daysInMonth);

    return {
      id: "projection",
      level: "info",
      icon: "🔮",
      title: `Projeção: ${formatCents(projected)} em despesas`,
      description: `No ritmo atual (dia ${dayOfMonth} de ${daysInMonth}), as despesas devem fechar o mês perto de ${formatCents(
        projected,
      )}.`,
    };
  }
}
