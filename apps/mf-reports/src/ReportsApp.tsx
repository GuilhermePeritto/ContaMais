import { api, formatCents } from "@contamais/shared";
import {
  BarChart,
  Card,
  DonutChart,
  EmptyState,
  Skeleton,
  useAsync,
  type DonutSlice,
} from "@contamais/ui";
import "./styles.css";

export interface ReportsAppProps {
  month: string;
}

function shortMonth(month: string): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("pt-BR", { month: "short" });
}

function DeltaValue({ pct }: { pct: number | null }) {
  if (pct === null)
    return <span style={{ color: "var(--c-text-soft)" }}>—</span>;
  const up = pct > 0;
  return (
    <span style={{ color: up ? "var(--c-expense)" : "var(--c-income)" }}>
      {up ? "▲" : "▼"} {Math.abs(pct)}%
    </span>
  );
}

export default function ReportsApp({ month }: ReportsAppProps) {
  const { data, loading } = useAsync(
    () => api.reports.comparison(month),
    [month],
  );

  if (loading || !data) {
    return (
      <div className="stack">
        <Skeleton height={200} radius={20} />
        <Skeleton height={120} radius={20} />
        <Skeleton height={200} radius={20} />
      </div>
    );
  }

  const { current, previous, deltas } = data;

  if (current.transactionCount === 0) {
    return (
      <Card variant="flush">
        <EmptyState
          icon="📊"
          title="Sem dados para o relatório"
          description="Adicione lançamentos neste mês para ver comparações e gráficos."
        />
      </Card>
    );
  }

  const donut: DonutSlice[] = current.byCategory.map((c) => ({
    label: c.name,
    value: c.totalCents,
    color: c.color,
  }));

  return (
    <div className="stack cm-animate-in">
      {/* Comparativo de barras */}
      <Card>
        <div className="section-title" style={{ marginBottom: 8 }}>
          Mês a mês
        </div>
        <BarChart
          formatValue={formatCents}
          groups={[
            {
              label: shortMonth(previous.month),
              values: [
                { value: previous.incomeCents, color: "var(--c-income)" },
                { value: previous.expenseCents, color: "var(--c-expense)" },
              ],
            },
            {
              label: shortMonth(current.month),
              values: [
                { value: current.incomeCents, color: "var(--c-income)" },
                { value: current.expenseCents, color: "var(--c-expense)" },
              ],
            },
          ]}
        />
        <div className="rep-legend">
          <span className="rep-legend__item">
            <span className="rep-dot" style={{ background: "var(--c-income)" }} />
            Entradas
          </span>
          <span className="rep-legend__item">
            <span className="rep-dot" style={{ background: "var(--c-expense)" }} />
            Saídas
          </span>
        </div>
      </Card>

      {/* Variações */}
      <div className="rep-deltas">
        <div className="rep-delta">
          <div className="rep-delta__label">Entradas</div>
          <div className="rep-delta__value">
            <DeltaValue pct={deltas.incomePct} />
          </div>
        </div>
        <div className="rep-delta">
          <div className="rep-delta__label">Saídas</div>
          <div className="rep-delta__value">
            <DeltaValue pct={deltas.expensePct} />
          </div>
        </div>
        <div className="rep-delta">
          <div className="rep-delta__label">Saldo</div>
          <div
            className="rep-delta__value"
            style={{
              color:
                deltas.balanceCents >= 0
                  ? "var(--c-income)"
                  : "var(--c-expense)",
              fontSize: "var(--fs-sm)",
            }}
          >
            {deltas.balanceCents >= 0 ? "+" : "−"}
            {formatCents(Math.abs(deltas.balanceCents))}
          </div>
        </div>
      </div>

      {/* Donut por categoria */}
      {donut.length > 0 && (
        <Card>
          <div className="section-title" style={{ marginBottom: 12 }}>
            Despesas por categoria
          </div>
          <div className="rep-donut-wrap">
            <DonutChart
              data={donut}
              centerValue={formatCents(current.expenseCents)}
              centerLabel="total"
            />
            <div className="rep-cat-legend">
              {current.byCategory.slice(0, 6).map((c) => (
                <div key={c.categoryId ?? "none"} className="rep-cat-row">
                  <span className="rep-dot" style={{ background: c.color }} />
                  <span className="rep-cat-row__name">
                    {c.icon} {c.name}
                  </span>
                  <span className="rep-cat-row__val">{c.share}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Detalhamento */}
      <Card className="stack">
        <div className="section-title">Detalhamento</div>
        {current.byCategory.map((c) => (
          <div key={c.categoryId ?? "none"} className="row row--between">
            <span className="row" style={{ gap: 8 }}>
              <span>{c.icon}</span>
              <strong style={{ fontSize: "var(--fs-sm)" }}>{c.name}</strong>
            </span>
            <span className="muted">{formatCents(c.totalCents)}</span>
          </div>
        ))}
        <div
          className="row row--between"
          style={{
            borderTop: "1px solid var(--c-border)",
            paddingTop: "var(--sp-3)",
            marginTop: "var(--sp-1)",
          }}
        >
          <strong>Total de saídas</strong>
          <strong style={{ color: "var(--c-expense)" }}>
            {formatCents(current.expenseCents)}
          </strong>
        </div>
      </Card>
    </div>
  );
}
