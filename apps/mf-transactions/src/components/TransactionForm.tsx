import {
  api,
  formatCents,
  parseToCents,
  type Category,
  type CreateTransactionInput,
  type TransactionType,
} from "@contamais/shared";
import {
  Button,
  Field,
  Input,
  SegmentedControl,
  Select,
  Textarea,
} from "@contamais/ui";
import { useMemo, useState } from "react";

function todayIso(month: string): string {
  // pré-seleciona um dia plausível dentro da competência exibida
  const now = new Date();
  const [y, m] = month.split("-").map(Number);
  const isCurrent =
    y === now.getFullYear() && m === now.getMonth() + 1;
  const day = isCurrent ? now.getDate() : 1;
  return `${month}-${String(day).padStart(2, "0")}`;
}

export function TransactionForm({
  month,
  categories,
  onCreated,
}: {
  month: string;
  categories: Category[];
  onCreated: () => void;
}) {
  const [type, setType] = useState<TransactionType>("EXPENSE");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(() => todayIso(month));
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredCats = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type],
  );

  const cents = parseToCents(amount);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (cents <= 0) return setError("Informe um valor válido.");
    if (!description.trim()) return setError("Informe uma descrição.");

    const payload: CreateTransactionInput = {
      description: description.trim(),
      amountCents: cents,
      type,
      date,
      categoryId: categoryId || null,
      notes: notes.trim() || null,
    };

    setSaving(true);
    try {
      await api.transactions.create(payload);
      onCreated();
    } catch {
      setError("Não foi possível salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="stack">
      <SegmentedControl<TransactionType>
        value={type}
        onChange={(v) => {
          setType(v);
          setCategoryId("");
        }}
        options={[
          { value: "EXPENSE", label: "Saída", tone: "expense" },
          { value: "INCOME", label: "Entrada", tone: "income" },
        ]}
      />

      <Field label="Valor">
        <Input
          amount
          inputMode="decimal"
          placeholder="R$ 0,00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{
            color:
              cents > 0
                ? type === "INCOME"
                  ? "var(--c-income)"
                  : "var(--c-expense)"
                : undefined,
          }}
          autoFocus
        />
      </Field>

      <Field label="Descrição">
        <Input
          placeholder="Ex.: Mercado da semana"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={120}
        />
      </Field>

      <Field label="Categoria">
        <Select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Sem categoria</option>
          {filteredCats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.icon} {c.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Data">
        <Input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </Field>

      <Field label="Observação (opcional)">
        <Textarea
          placeholder="Algum detalhe…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={280}
        />
      </Field>

      {error && (
        <span style={{ color: "var(--c-danger)", fontSize: "var(--fs-sm)" }}>
          {error}
        </span>
      )}

      <Button type="submit" block disabled={saving}>
        {saving
          ? "Salvando…"
          : `Adicionar ${type === "INCOME" ? "entrada" : "saída"} de ${formatCents(cents)}`}
      </Button>
    </form>
  );
}
