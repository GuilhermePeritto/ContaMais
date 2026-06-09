import type { HTMLAttributes } from "react";
import { cx } from "../utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "flush" | "gradient";
}

export function Card({ variant = "default", className, ...rest }: CardProps) {
  return (
    <div
      className={cx(
        "cm-card",
        variant === "flush" && "cm-card--flush",
        variant === "gradient" && "cm-card--gradient",
        className,
      )}
      {...rest}
    />
  );
}
