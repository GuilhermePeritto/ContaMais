/** Gráficos leves em SVG — sem dependências externas, ótimos no mobile. */

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export function DonutChart({
  data,
  size = 168,
  thickness = 22,
  centerLabel,
  centerValue,
}: {
  data: DonutSlice[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--c-surface-2)"
          strokeWidth={thickness}
        />
        {total > 0 &&
          data.map((d, i) => {
            const fraction = d.value / total;
            const dash = fraction * circumference;
            const seg = (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={d.color}
                strokeWidth={thickness}
                strokeLinecap="round"
                strokeDasharray={`${Math.max(dash - 2, 0)} ${circumference}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return seg;
          })}
      </g>
      {(centerValue || centerLabel) && (
        <>
          {centerValue && (
            <text
              x="50%"
              y="46%"
              className="cm-donut__center"
              style={{
                fontSize: 20,
                fontWeight: 700,
                fill: "var(--c-text)",
              }}
            >
              {centerValue}
            </text>
          )}
          {centerLabel && (
            <text
              x="50%"
              y="60%"
              className="cm-donut__center"
              style={{ fontSize: 11, fill: "var(--c-text-muted)" }}
            >
              {centerLabel}
            </text>
          )}
        </>
      )}
    </svg>
  );
}

export interface BarGroup {
  label: string;
  values: { value: number; color: string }[];
}

/** Gráfico de barras agrupadas (ex.: receita vs. despesa por mês). */
export function BarChart({
  groups,
  height = 160,
  formatValue,
}: {
  groups: BarGroup[];
  height?: number;
  formatValue?: (v: number) => string;
}) {
  const max = Math.max(
    1,
    ...groups.flatMap((g) => g.values.map((v) => v.value)),
  );

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: 16,
        height,
        padding: "8px 4px 0",
      }}
    >
      {groups.map((g, gi) => (
        <div
          key={gi}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            height: "100%",
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "flex-end",
              gap: 6,
              width: "100%",
              justifyContent: "center",
            }}
          >
            {g.values.map((v, vi) => (
              <div
                key={vi}
                title={formatValue ? formatValue(v.value) : String(v.value)}
                style={{
                  width: 18,
                  height: `${(v.value / max) * 100}%`,
                  minHeight: v.value > 0 ? 6 : 0,
                  background: v.color,
                  borderRadius: "6px 6px 0 0",
                  transition: "height 400ms cubic-bezier(0.4,0,0.2,1)",
                }}
              />
            ))}
          </div>
          <span
            style={{
              fontSize: 12,
              color: "var(--c-text-muted)",
              fontWeight: 600,
            }}
          >
            {g.label}
          </span>
        </div>
      ))}
    </div>
  );
}
