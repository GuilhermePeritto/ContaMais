import { api, formatCents, type Transaction } from "@contamais/shared";
import { Button, Card, EmptyState, Sheet, Skeleton, useAsync } from "@contamais/ui";
import { useEffect, useRef, useState } from "react";
import { TransactionForm } from "./components/TransactionForm";
import { TransactionItem } from "./components/TransactionItem";
import "./styles.css";

export interface TransactionsAppProps {
  month: string;
  onMutate?: () => void;
  openAddSignal?: number;
}

export default function TransactionsApp({
  month,
  onMutate,
  openAddSignal,
}: TransactionsAppProps) {
  const {
    data: transactions,
    loading,
    reload,
  } = useAsync(() => api.transactions.list({ month }), [month]);
  const { data: categories } = useAsync(() => api.categories.list(), []);

  const [addOpen, setAddOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Transaction | null>(null);
  const lastSignal = useRef<number | undefined>(openAddSignal);

  // host pediu para abrir o formulário (FAB do shell)
  useEffect(() => {
    if (openAddSignal !== undefined && openAddSignal !== lastSignal.current) {
      lastSignal.current = openAddSignal;
      setAddOpen(true);
    }
  }, [openAddSignal]);

  const rows = transactions ?? [];
  const income = sumByType(rows, "INCOME");
  const expense = sumByType(rows, "EXPENSE");

  function afterMutation() {
    reload();
    onMutate?.();
  }

  async function confirmDelete() {
    if (!toDelete) return;
    await api.transactions.remove(toDelete.id);
    setToDelete(null);
    afterMutation();
  }

  return (
    <div className="stack cm-animate-in">
      <div className="tx-summary">
        <SummaryCell label="↑ Entradas" value={income} color="var(--c-income)" />
        <SummaryCell label="↓ Saídas" value={expense} color="var(--c-expense)" />
      </div>

      <Button block onClick={() => setAddOpen(true)} leftIcon={<span>＋</span>}>
        Adicionar lançamento
      </Button>

      {loading ? (
        <div className="stack">
          <Skeleton height={64} radius={14} />
          <Skeleton height={64} radius={14} />
          <Skeleton height={64} radius={14} />
        </div>
      ) : rows.length === 0 ? (
        <Card variant="flush">
          <EmptyState
            icon="🧾"
            title="Nenhum lançamento neste mês"
            description="Toque em “Adicionar lançamento” para registrar a primeira entrada ou saída."
          />
        </Card>
      ) : (
        <div className="tx-list">
          {rows.map((tx) => (
            <TransactionItem key={tx.id} tx={tx} onDelete={setToDelete} />
          ))}
        </div>
      )}

      <Sheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Novo lançamento"
      >
        <TransactionForm
          month={month}
          categories={categories ?? []}
          onCreated={() => {
            setAddOpen(false);
            afterMutation();
          }}
        />
      </Sheet>

      <Sheet
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Excluir lançamento?"
      >
        {toDelete && (
          <div className="stack">
            <p className="muted">
              “{toDelete.description}” — {formatCents(toDelete.amountCents)}.
              Esta ação não pode ser desfeita.
            </p>
            <Button variant="danger" block onClick={confirmDelete}>
              Excluir
            </Button>
            <Button variant="ghost" block onClick={() => setToDelete(null)}>
              Cancelar
            </Button>
          </div>
        )}
      </Sheet>
    </div>
  );
}

function sumByType(rows: Transaction[], type: Transaction["type"]): number {
  return rows
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + t.amountCents, 0);
}

function SummaryCell({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="tx-summary__cell">
      <div className="tx-summary__label">{label}</div>
      <div className="tx-summary__value" style={{ color }}>
        {formatCents(value)}
      </div>
    </div>
  );
}
