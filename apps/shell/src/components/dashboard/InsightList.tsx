import type { Insight, InsightLevel } from "@contamais/shared";
import { Badge, Card, IconBubble } from "@contamais/ui";

const BADGE_LABEL: Record<InsightLevel, string> = {
  good: "ok",
  info: "info",
  warning: "atenção",
  danger: "alerta",
};

const BADGE_TONE: Record<InsightLevel, "good" | "info" | "warning" | "danger"> =
  {
    good: "good",
    info: "info",
    warning: "warning",
    danger: "danger",
  };

function InsightCard({ insight }: { insight: Insight }) {
  return (
    <Card
      className="row"
      style={{ alignItems: "flex-start", gap: "var(--sp-3)" }}
    >
      <IconBubble bg="var(--c-surface-2)">{insight.icon}</IconBubble>
      <div style={{ flex: 1 }}>
        <div className="row row--between">
          <strong style={{ fontSize: "var(--fs-md)" }}>{insight.title}</strong>
          <Badge tone={BADGE_TONE[insight.level]}>
            {BADGE_LABEL[insight.level]}
          </Badge>
        </div>
        <p className="muted" style={{ marginTop: 4 }}>
          {insight.description}
        </p>
      </div>
    </Card>
  );
}

export function InsightList({ insights }: { insights: Insight[] }) {
  if (insights.length === 0) return null;
  return (
    <div className="stack">
      <span className="section-title">💡 Inteligências</span>
      {insights.map((insight) => (
        <InsightCard key={insight.id} insight={insight} />
      ))}
    </div>
  );
}
