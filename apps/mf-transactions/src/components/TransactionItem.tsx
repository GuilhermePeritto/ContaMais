import {
  formatCents,
  formatDayLabel,
  type Transaction,
} from "@contamais/shared";
import { IconBubble } from "@contamais/ui";

export function TransactionItem({
  tx,
  onDelete,
}: {
  tx: Transaction;
  onDelete: (tx: Transaction) => void;
}) {
  const income = tx.type === "INCOME";
  return (
    <div
      className="tx-item"
      onClick={() => onDelete(tx)}
      role="button"
      tabIndex={0}
    >
      <IconBubble
        bg={income ? "var(--c-income-soft)" : "var(--c-surface-2)"}
        color={tx.category?.color}
      >
        {tx.category?.icon ?? (income ? "💰" : "🧾")}
      </IconBubble>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="tx-item__desc">{tx.description}</div>
        <div className="tx-item__meta">
          {formatDayLabel(tx.date)} · {tx.category?.name ?? "Sem categoria"} ·{" "}
          {tx.author.name}
        </div>
      </div>
      <div
        className="tx-item__amount"
        style={{ color: income ? "var(--c-income)" : "var(--c-text)" }}
      >
        {income ? "+" : "−"} {formatCents(tx.amountCents)}
      </div>
    </div>
  );
}
