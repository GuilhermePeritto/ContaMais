import { api, type Account } from "@contamais/shared";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const KEY = "contamais.activeAccount";

interface AccountState {
  accounts: Account[];
  loading: boolean;
  activeAccountId: string | null;
  activeAccount: Account | null;
  setActiveAccount: (id: string) => void;
  reload: () => Promise<void>;
}

const AccountContext = createContext<AccountState | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAccountId, setActiveId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  });

  const reload = useCallback(async () => {
    const list = await api.accounts.list();
    setAccounts(list);
    // garante uma conta ativa válida
    setActiveId((current) => {
      if (current && list.some((a) => a.id === current)) return current;
      return list[0]?.id ?? null;
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    reload().finally(() => setLoading(false));
  }, [reload]);

  const setActiveAccount = useCallback((id: string) => {
    setActiveId(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<AccountState>(
    () => ({
      accounts,
      loading,
      activeAccountId,
      activeAccount: accounts.find((a) => a.id === activeAccountId) ?? null,
      setActiveAccount,
      reload,
    }),
    [accounts, loading, activeAccountId, setActiveAccount, reload],
  );

  return (
    <AccountContext.Provider value={value}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccounts() {
  const ctx = useContext(AccountContext);
  if (!ctx)
    throw new Error("useAccounts deve ser usado dentro de AccountProvider");
  return ctx;
}
