/** Helpers de formatação (pt-BR) compartilhados pelos microfrontends. */
/** Formata centavos como moeda BRL. Ex.: 123456 -> "R$ 1.234,56" */
export declare function formatCents(cents: number): string;
/**
 * Converte string digitada em centavos, tolerando os formatos comuns:
 * "1.234,56", "1234,56", "1234.56", "R$ 50,00", "1.50".
 * Detecta o separador decimal em vez de assumir que "." é sempre milhar.
 */
export declare function parseToCents(input: string): number;
/** YYYY-MM -> "junho de 2026" */
export declare function formatMonthLabel(month: string): string;
/** Data ISO (YYYY-MM-DD) -> "09 jun" */
export declare function formatDayLabel(isoDate: string): string;
/** Competência atual no formato YYYY-MM. */
export declare function currentMonth(): string;
/** Mês anterior a um YYYY-MM. */
export declare function previousMonth(month: string): string;
/** Variação percentual entre dois valores; null se base for 0. */
export declare function pctChange(current: number, previous: number): number | null;
