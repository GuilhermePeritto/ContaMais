import type { CSSProperties, ReactNode } from "react";
import { cx } from "../utils";

/* ===== Badge ===== */
export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?:
    | "neutral"
    | "income"
    | "expense"
    | "warning"
    | "info"
    | "good"
    | "danger";
}) {
  return (
    <span className={cx("cm-badge", tone !== "neutral" && `cm-badge--${tone}`)}>
      {children}
    </span>
  );
}

/* ===== IconBubble ===== */
export function IconBubble({
  children,
  color,
  bg,
  size = "md",
}: {
  children: ReactNode;
  color?: string;
  bg?: string;
  size?: "md" | "lg";
}) {
  return (
    <span
      className={cx("cm-bubble", `cm-bubble--${size}`)}
      style={{ background: bg ?? "var(--c-surface-2)", color }}
    >
      {children}
    </span>
  );
}

/* ===== ProgressBar ===== */
export function ProgressBar({
  value,
  color = "var(--c-primary)",
}: {
  /** 0–100 */
  value: number;
  color?: string;
}) {
  return (
    <div className="cm-progress">
      <div
        className="cm-progress__fill"
        style={{
          width: `${Math.max(0, Math.min(100, value))}%`,
          background: color,
        }}
      />
    </div>
  );
}

/* ===== Stat ===== */
export function Stat({
  label,
  value,
  style,
}: {
  label: string;
  value: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div style={style}>
      <div className="cm-stat__label">{label}</div>
      <div className="cm-stat__value">{value}</div>
    </div>
  );
}

/* ===== Skeleton ===== */
export function Skeleton({
  width = "100%",
  height = 16,
  radius,
}: {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
}) {
  return (
    <div
      className="cm-skeleton"
      style={{ width, height, borderRadius: radius }}
    />
  );
}

/* ===== EmptyState ===== */
export function EmptyState({
  icon = "📭",
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="cm-empty">
      <div className="cm-empty__icon">{icon}</div>
      <div className="cm-empty__title">{title}</div>
      {description && <p style={{ maxWidth: 280 }}>{description}</p>}
      {action}
    </div>
  );
}

/* ===== SegmentedControl ===== */
export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  tone?: "income" | "expense";
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="cm-segmented">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={cx(
            "cm-segmented__item",
            opt.tone && `cm-segmented__item--${opt.tone}`,
            value === opt.value && "cm-segmented__item--active",
          )}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
