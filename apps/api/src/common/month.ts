/** Utilidades de competência (YYYY-MM) usadas em relatórios e insights. */

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isValidMonth(month: string): boolean {
  return MONTH_RE.test(month);
}

/** Intervalo [início, fimExclusivo) em UTC para uma competência YYYY-MM. */
export function monthRange(month: string): { start: Date; end: Date } {
  const [year, m] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, m - 1, 1));
  const end = new Date(Date.UTC(year, m, 1));
  return { start, end };
}

/** YYYY-MM anterior. */
export function previousMonth(month: string): string {
  const [year, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(year, m - 1, 1));
  d.setUTCMonth(d.getUTCMonth() - 1);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Date -> YYYY-MM-DD (parte da data, UTC). */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
