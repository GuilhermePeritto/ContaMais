import { formatCents, formatMonthLabel } from "@contamais/shared";
import { Card, Stat } from "@contamais/ui";

export function BalanceCard({
  month,
  incomeCents,
  expenseCents,
  balanceCents,
}: {
  month: string;
  incomeCents: number;
  expenseCents: number;
  balanceCents: number;
}) {
  return (
    <Card variant="gradient">
      <div className="cm-stat__label" style={{ opacity: 0.9 }}>
        Saldo de {formatMonthLabel(month)}
      </div>
      <div
        style={{
          fontSize: "var(--fs-3xl)",
          fontWeight: 800,
          letterSpacing: "-1px",
          margin: "4px 0 16px",
        }}
      >
        {formatCents(balanceCents)}
      </div>
      <div className="row" style={{ gap: "var(--sp-6)" }}>
        <Stat label="↑ Entradas" value={formatCents(incomeCents)} />
        <Stat label="↓ Saídas" value={formatCents(expenseCents)} />
      </div>
    </Card>
  );
}
