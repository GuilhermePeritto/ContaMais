import { Button, Field, Input } from "@contamais/ui";
import { useState } from "react";
import { useSubmit } from "../useSubmit";

export function LoginForm({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { submit, loading, error } = useSubmit(onLogin, "Não foi possível entrar.");

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        submit(email.trim(), password);
      }}
    >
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
      <Field label="Senha" error={error ?? undefined}>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••"
          autoComplete="current-password"
          hasError={!!error}
          required
        />
      </Field>
      <Button type="submit" block disabled={loading}>
        {loading ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
