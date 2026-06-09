import { formatCents, type CategoryBreakdown } from "@contamais/shared";
import { Card, ProgressBar } from "@contamais/ui";

export function CategoryBreakdownCard({
  items,
  limit = 5,
}: {
  items: CategoryBreakdown[];
  limit?: number;
}) {
  if (items.length === 0) return null;
  return (
    <div className="stack">
      <span className="section-title">Para onde foi o dinheiro</span>
      <Card className="stack">
        {items.slice(0, limit).map((c) => (
          <div
            key={c.categoryId ?? "none"}
            className="stack"
            style={{ gap: 6 }}
          >
            <div className="row row--between">
              <span className="row" style={{ gap: 8 }}>
                <span>{c.icon}</span>
                <strong style={{ fontSize: "var(--fs-sm)" }}>{c.name}</strong>
              </span>
              <span className="muted">
                {formatCents(c.totalCents)} · {c.share}%
              </span>
            </div>
            <ProgressBar value={c.share} color={c.color} />
          </div>
        ))}
      </Card>
    </div>
  );
}
