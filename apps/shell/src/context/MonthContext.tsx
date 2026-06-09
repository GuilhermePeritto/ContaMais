import { currentMonth, previousMonth } from "@contamais/shared";
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface MonthState {
  month: string;
  setMonth: (m: string) => void;
  goPrev: () => void;
  goNext: () => void;
  /** força refresh de dados dependentes (dashboard) após mutações nos MFEs */
  revision: number;
  bumpRevision: () => void;
}

function nextMonth(month: string): string {
  const [year, m] = month.split("-").map(Number);
  const d = new Date(year, m, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

const MonthContext = createContext<MonthState | null>(null);

export function MonthProvider({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(currentMonth());
  const [revision, setRevision] = useState(0);

  const value = useMemo<MonthState>(
    () => ({
      month,
      setMonth,
      goPrev: () => setMonth((m) => previousMonth(m)),
      goNext: () => setMonth((m) => nextMonth(m)),
      revision,
      bumpRevision: () => setRevision((r) => r + 1),
    }),
    [month, revision],
  );

  return (
    <MonthContext.Provider value={value}>{children}</MonthContext.Provider>
  );
}

export function useMonth() {
  const ctx = useContext(MonthContext);
  if (!ctx) throw new Error("useMonth deve ser usado dentro de MonthProvider");
  return ctx;
}
