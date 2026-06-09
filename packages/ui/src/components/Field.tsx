import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cx } from "../utils";

export function Field({
  label,
  error,
  children,
}: {
  label?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="cm-field">
      {label && <label className="cm-field__label">{label}</label>}
      {children}
      {error && <span className="cm-field__error">{error}</span>}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  amount?: boolean;
}

export function Input({ hasError, amount, className, ...rest }: InputProps) {
  return (
    <input
      className={cx(
        "cm-input",
        amount && "cm-input-amount",
        hasError && "cm-input--error",
        className,
      )}
      {...rest}
    />
  );
}

export function Select({
  className,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cx("cm-select", className)} {...rest} />;
}

export function Textarea({
  className,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx("cm-textarea", className)} {...rest} />;
}
