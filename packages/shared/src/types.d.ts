/**
 * Contratos compartilhados entre o frontend (shell + microfrontends) e a API.
 * A API (NestJS/Prisma) é a fonte da verdade; estes tipos espelham os DTOs HTTP.
 */
export type TransactionType = "INCOME" | "EXPENSE";
export interface User {
    id: string;
    name: string;
    email: string;
    householdId: string;
}
export interface Household {
    id: string;
    name: string;
    members: User[];
}
export interface Category {
    id: string;
    name: string;
    /** emoji ou chave de ícone */
    icon: string;
    /** cor em hex para gráficos/badges */
    color: string;
    type: TransactionType;
}
export interface Transaction {
    id: string;
    description: string;
    /** valor SEMPRE positivo, em centavos. O sinal vem de `type`. */
    amountCents: number;
    type: TransactionType;
    /** ISO date (YYYY-MM-DD) da competência */
    date: string;
    category: Category | null;
    /** quem lançou */
    author: Pick<User, "id" | "name">;
    notes?: string | null;
    createdAt: string;
}
export interface CreateTransactionInput {
    description: string;
    amountCents: number;
    type: TransactionType;
    date: string;
    categoryId?: string | null;
    notes?: string | null;
}
export type UpdateTransactionInput = Partial<CreateTransactionInput>;
export interface CreateCategoryInput {
    name: string;
    icon: string;
    color: string;
    type: TransactionType;
}
export interface RegisterInput {
    name: string;
    email: string;
    password: string;
    householdName?: string;
}
/** Resumo mensal usado pelo dashboard. */
export interface MonthlySummary {
    /** competência no formato YYYY-MM */
    month: string;
    incomeCents: number;
    expenseCents: number;
    balanceCents: number;
    /** % da renda que sobrou (0–100); null se não houve renda */
    savingsRate: number | null;
    transactionCount: number;
    byCategory: CategoryBreakdown[];
}
export interface CategoryBreakdown {
    categoryId: string | null;
    name: string;
    icon: string;
    color: string;
    totalCents: number;
    /** participação no total de despesas do mês (0–100) */
    share: number;
}
/** Comparação mês-a-mês (atual vs. anterior). */
export interface MonthComparison {
    current: MonthlySummary;
    previous: MonthlySummary;
    deltas: {
        incomePct: number | null;
        expensePct: number | null;
        balanceCents: number;
    };
}
export type InsightLevel = "good" | "info" | "warning" | "danger";
/** "Inteligências" geradas pela API a partir dos hábitos de gasto. */
export interface Insight {
    id: string;
    level: InsightLevel;
    title: string;
    description: string;
    /** ícone/emoji */
    icon: string;
}
export interface AuthResponse {
    token: string;
    user: User;
}
