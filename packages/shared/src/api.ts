/** Client HTTP fino e tipado para a API do ContaMais. */
import type {
  Account,
  AccountDetail,
  AuthResponse,
  Category,
  CreateAccountInput,
  CreateCategoryInput,
  CreateTransactionInput,
  Insight,
  Invite,
  MonthComparison,
  MonthlySummary,
  PendingInvite,
  RegisterInput,
  Transaction,
  UpdateTransactionInput,
} from "./types";

const TOKEN_KEY = "contamais.token";

function getBaseUrl(): string {
  // Em apps Vite, `import.meta.env.VITE_API_URL`; fallback para dev local.
  const fromEnv =
    typeof import.meta !== "undefined"
      ? (import.meta as unknown as { env?: Record<string, string> }).env
          ?.VITE_API_URL
      : undefined;
  return fromEnv ?? "http://localhost:3333";
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(`${getBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      message = body.message ?? message;
    } catch {
      /* corpo não-JSON */
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  auth: {
    login(email: string, password: string) {
      return request<AuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    },
    register(input: RegisterInput) {
      return request<AuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    me() {
      return request<AuthResponse["user"]>("/auth/me");
    },
  },
  accounts: {
    list() {
      return request<Account[]>("/accounts");
    },
    get(accountId: string) {
      return request<AccountDetail>(`/accounts/${accountId}`);
    },
    create(input: CreateAccountInput) {
      return request<Account>("/accounts", {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    update(accountId: string, input: Partial<CreateAccountInput>) {
      return request<Account>(`/accounts/${accountId}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      });
    },
    remove(accountId: string) {
      return request<void>(`/accounts/${accountId}`, { method: "DELETE" });
    },
    leave(accountId: string) {
      return request<void>(`/accounts/${accountId}/leave`, { method: "POST" });
    },
    invite(accountId: string, email: string) {
      return request<Invite>(`/accounts/${accountId}/invites`, {
        method: "POST",
        body: JSON.stringify({ email }),
      });
    },
    invites(accountId: string) {
      return request<Invite[]>(`/accounts/${accountId}/invites`);
    },
  },
  invites: {
    pending() {
      return request<PendingInvite[]>("/invites/pending");
    },
    accept(inviteId: string) {
      return request<AccountDetail>(`/invites/${inviteId}/accept`, {
        method: "POST",
      });
    },
    decline(inviteId: string) {
      return request<void>(`/invites/${inviteId}/decline`, { method: "POST" });
    },
    acceptByToken(token: string) {
      return request<AccountDetail>("/invites/accept-by-token", {
        method: "POST",
        body: JSON.stringify({ token }),
      });
    },
  },
  categories: {
    list(accountId: string) {
      return request<Category[]>(`/accounts/${accountId}/categories`);
    },
    create(accountId: string, input: CreateCategoryInput) {
      return request<Category>(`/accounts/${accountId}/categories`, {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    update(accountId: string, id: string, input: Partial<CreateCategoryInput>) {
      return request<Category>(`/accounts/${accountId}/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify(input),
      });
    },
    remove(accountId: string, id: string) {
      return request<void>(`/accounts/${accountId}/categories/${id}`, {
        method: "DELETE",
      });
    },
  },
  transactions: {
    list(accountId: string, params?: { month?: string }) {
      const qs = params?.month ? `?month=${params.month}` : "";
      return request<Transaction[]>(
        `/accounts/${accountId}/transactions${qs}`,
      );
    },
    get(accountId: string, id: string) {
      return request<Transaction>(`/accounts/${accountId}/transactions/${id}`);
    },
    create(accountId: string, input: CreateTransactionInput) {
      return request<Transaction>(`/accounts/${accountId}/transactions`, {
        method: "POST",
        body: JSON.stringify(input),
      });
    },
    update(accountId: string, id: string, input: UpdateTransactionInput) {
      return request<Transaction>(
        `/accounts/${accountId}/transactions/${id}`,
        { method: "PATCH", body: JSON.stringify(input) },
      );
    },
    remove(accountId: string, id: string) {
      return request<void>(`/accounts/${accountId}/transactions/${id}`, {
        method: "DELETE",
      });
    },
  },
  reports: {
    summary(accountId: string, month: string) {
      return request<MonthlySummary>(
        `/accounts/${accountId}/reports/summary?month=${month}`,
      );
    },
    comparison(accountId: string, month: string) {
      return request<MonthComparison>(
        `/accounts/${accountId}/reports/comparison?month=${month}`,
      );
    },
  },
  insights: {
    list(accountId: string, month: string) {
      return request<Insight[]>(
        `/accounts/${accountId}/insights?month=${month}`,
      );
    },
  },
};
