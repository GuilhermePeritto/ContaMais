import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const KEY = "contamais.hideValues";

interface PrivacyState {
  hideValues: boolean;
  toggle: () => void;
}

const PrivacyContext = createContext<PrivacyState | null>(null);

export function PrivacyProvider({ children }: { children: ReactNode }) {
  const [hideValues, setHide] = useState<boolean>(() => {
    try {
      return localStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, hideValues ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [hideValues]);

  const value = useMemo<PrivacyState>(
    () => ({ hideValues, toggle: () => setHide((h) => !h) }),
    [hideValues],
  );

  return (
    <PrivacyContext.Provider value={value}>
      {children}
    </PrivacyContext.Provider>
  );
}

export function usePrivacy() {
  const ctx = useContext(PrivacyContext);
  if (!ctx)
    throw new Error("usePrivacy deve ser usado dentro de PrivacyProvider");
  return ctx;
}
