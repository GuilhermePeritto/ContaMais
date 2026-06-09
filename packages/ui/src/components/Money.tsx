import type { CSSProperties } from "react";

const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/**
 * Exibe um valor monetário (centavos) respeitando o modo "ocultar valores".
 * Quando `hidden`, mostra "R$ ••••" como nos apps de banco.
 */
export function Money({
  cents,
  hidden = false,
  sign,
  className,
  style,
}: {
  cents: number;
  hidden?: boolean;
  /** prefixa com + / − (para entradas/saídas) */
  sign?: "+" | "-" | "auto";
  className?: string;
  style?: CSSProperties;
}) {
  let prefix = "";
  if (sign === "+") prefix = "+ ";
  else if (sign === "-") prefix = "− ";
  else if (sign === "auto") prefix = cents < 0 ? "− " : "";

  return (
    <span className={className} style={style}>
      {prefix}
      {hidden ? "R$ ••••" : BRL.format(Math.abs(cents) / 100)}
    </span>
  );
}
