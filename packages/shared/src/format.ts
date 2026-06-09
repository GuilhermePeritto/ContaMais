/** Helpers de formatação (pt-BR) compartilhados pelos microfrontends. */

const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Formata centavos como moeda BRL. Ex.: 123456 -> "R$ 1.234,56" */
export function formatCents(cents: number): string {
  return BRL.format(cents / 100);
}

/**
 * Converte string digitada em centavos, tolerando os formatos comuns:
 * "1.234,56", "1234,56", "1234.56", "R$ 50,00", "1.50".
 * Detecta o separador decimal em vez de assumir que "." é sempre milhar.
 */
export function parseToCents(input: string): number {
  if (!input) return 0;
  let s = input.replace(/\s/g, "").replace(/R\$/gi, "");

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");

  if (hasComma && hasDot) {
    // O último separador a aparecer é o decimal; o outro é de milhar.
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (hasComma) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (hasDot) {
    // Só ponto: grupos de 3 dígitos ou múltiplos pontos => milhar; senão decimal.
    const parts = s.split(".");
    const last = parts[parts.length - 1];
    if (parts.length > 2 || last.length === 3) {
      s = s.replace(/\./g, "");
    }
  }

  const value = Number.parseFloat(s);
  if (Number.isNaN(value)) return 0;
  return Math.round(value * 100);
}

/** YYYY-MM -> "junho de 2026" */
export function formatMonthLabel(month: string): string {
  const [year, m] = month.split("-").map(Number);
  const d = new Date(year, (m ?? 1) - 1, 1);
  return d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

/** Data ISO (YYYY-MM-DD) -> "09 jun" */
export function formatDayLabel(isoDate: string): string {
  const [year, m, day] = isoDate.split("-").map(Number);
  const d = new Date(year, (m ?? 1) - 1, day ?? 1);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

/** Competência atual no formato YYYY-MM. */
export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** Mês anterior a um YYYY-MM. */
export function previousMonth(month: string): string {
  const [year, m] = month.split("-").map(Number);
  const d = new Date(year, (m ?? 1) - 1, 1);
  d.setMonth(d.getMonth() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Variação percentual entre dois valores; null se base for 0. */
export function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}
