import { formatCents } from "@contamais/shared";
import { Badge, Card, ProgressBar } from "@contamais/ui";

function savingsColor(rate: number): string {
  if (rate >= 20) return "var(--c-income)";
  if (rate >= 10) return "var(--c-warning)";
  return "var(--c-expense)";
}

export function SavingsCard({
  savingsRate,
  balanceCents,
}: {
  savingsRate: number;
  balanceCents: number;
}) {
  const positive = balanceCents >= 0;
  return (
    <Card>
      <div className="row row--between" style={{ marginBottom: 10 }}>
        <span className="section-title">Taxa de poupança</span>
        <Badge tone={positive ? "good" : "danger"}>{savingsRate}%</Badge>
      </div>
      <ProgressBar
        value={Math.max(0, savingsRate)}
        color={savingsColor(savingsRate)}
      />
      <p className="muted" style={{ marginTop: 10 }}>
        {positive
          ? `Vocês guardaram ${formatCents(balanceCents)} este mês.`
          : `O mês fechou negativo em ${formatCents(Math.abs(balanceCents))}.`}
      </p>
    </Card>
  );
}
