/** Client HTTP fino e tipado para a API do ContaMais. */
import type { AuthResponse, Category, CreateCategoryInput, CreateTransactionInput, Insight, MonthComparison, MonthlySummary, RegisterInput, Transaction, UpdateTransactionInput } from "./types";
export declare function getToken(): string | null;
export declare function setToken(token: string | null): void;
export declare class ApiError extends Error {
    status: number;
    constructor(status: number, message: string);
}
export declare const api: {
    auth: {
        login(email: string, password: string): Promise<AuthResponse>;
        register(input: RegisterInput): Promise<AuthResponse>;
        me(): Promise<import("./types").User>;
    };
    categories: {
        list(): Promise<Category[]>;
        create(input: CreateCategoryInput): Promise<Category>;
        update(id: string, input: Partial<CreateCategoryInput>): Promise<Category>;
        remove(id: string): Promise<void>;
    };
    transactions: {
        list(params?: {
            month?: string;
        }): Promise<Transaction[]>;
        get(id: string): Promise<Transaction>;
        create(input: CreateTransactionInput): Promise<Transaction>;
        update(id: string, input: UpdateTransactionInput): Promise<Transaction>;
        remove(id: string): Promise<void>;
    };
    reports: {
        summary(month: string): Promise<MonthlySummary>;
        comparison(month: string): Promise<MonthComparison>;
    };
    insights: {
        list(month: string): Promise<Insight[]>;
    };
};
