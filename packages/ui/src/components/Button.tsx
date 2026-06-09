import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "md" | "sm";
  block?: boolean;
  leftIcon?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  block,
  leftIcon,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cx(
        "cm-btn",
        `cm-btn--${variant}`,
        size === "sm" && "cm-btn--sm",
        block && "cm-btn--block",
        className,
      )}
      {...rest}
    >
      {leftIcon}
      {children}
    </button>
  );
}
