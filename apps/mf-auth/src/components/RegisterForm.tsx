import { type RegisterInput } from "@contamais/shared";
import { Button, Field, Input } from "@contamais/ui";
import { useState } from "react";
import { useSubmit } from "../useSubmit";

export function RegisterForm({
  onRegister,
}: {
  onRegister: (input: RegisterInput) => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [householdName, setHouseholdName] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const { submit, loading, error } = useSubmit(
    onRegister,
    "Não foi possível criar a conta.",
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);
    if (password.length < 6) {
      setLocalError("A senha deve ter ao menos 6 caracteres.");
      return;
    }
    submit({
      name: name.trim(),
      email: email.trim(),
      password,
      householdName: householdName.trim() || undefined,
    });
  }

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <Field label="Seu nome">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex.: Ana"
          autoComplete="name"
          required
        />
      </Field>
      <Field label="Nome do lar (opcional)">
        <Input
          value={householdName}
          onChange={(e) => setHouseholdName(e.target.value)}
          placeholder="Ex.: Casa da Ana & Bê"
        />
      </Field>
      <Field label="E-mail">
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@email.com"
          autoComplete="email"
          required
        />
      </Field>
      <Field label="Senha" error={localError ?? error ?? undefined}>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="mínimo 6 caracteres"
          autoComplete="new-password"
          hasError={!!(localError || error)}
          required
        />
      </Field>
      <Button type="submit" block disabled={loading}>
        {loading ? "Criando conta…" : "Criar conta"}
      </Button>
    </form>
  );
}
