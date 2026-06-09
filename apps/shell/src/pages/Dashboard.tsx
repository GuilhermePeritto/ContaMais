import { api } from "@contamais/shared";
import { EmptyState, Skeleton, useAsync } from "@contamais/ui";
import { useAuth } from "../context/AuthContext";
import { useMonth } from "../context/MonthContext";
import { BalanceCard } from "../components/dashboard/BalanceCard";
import { CategoryBreakdownCard } from "../components/dashboard/CategoryBreakdownCard";
import { InsightList } from "../components/dashboard/InsightList";
import { SavingsCard } from "../components/dashboard/SavingsCard";

export function Dashboard() {
  const { user } = useAuth();
  const { month, revision } = useMonth();

  const { data, loading } = useAsync(
    () =>
      Promise.all([api.reports.summary(month), api.insights.list(month)]).then(
        ([summary, insights]) => ({ summary, insights }),
      ),
    [month, revision],
  );

  if (loading || !data) {
    return (
      <div className="stack">
        <Skeleton height={150} radius={20} />
        <Skeleton height={90} radius={20} />
        <Skeleton height={90} radius={20} />
      </div>
    );
  }

  const { summary, insights } = data;

  if (summary.transactionCount === 0) {
    return (
      <div className="stack cm-animate-in">
        <BalanceCard
          month={month}
          incomeCents={0}
          expenseCents={0}
          balanceCents={0}
        />
        <EmptyState
          icon="👋"
          title="Mês ainda sem lançamentos"
          description="Toque no + para registrar a primeira entrada ou saída do casal."
        />
      </div>
    );
  }

  return (
    <div className="stack cm-animate-in">
      <BalanceCard
        month={month}
        incomeCents={summary.incomeCents}
        expenseCents={summary.expenseCents}
        balanceCents={summary.balanceCents}
      />

      {summary.savingsRate !== null && (
        <SavingsCard
          savingsRate={summary.savingsRate}
          balanceCents={summary.balanceCents}
        />
      )}

      <InsightList insights={insights} />

      <CategoryBreakdownCard items={summary.byCategory} />

      <p className="muted" style={{ textAlign: "center", marginTop: 8 }}>
        {summary.transactionCount} lançamento(s) · lar de {user?.name}
      </p>
    </div>
  );
}
