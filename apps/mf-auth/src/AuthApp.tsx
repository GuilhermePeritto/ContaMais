import { type RegisterInput } from "@contamais/shared";
import { Card, SegmentedControl } from "@contamais/ui";
import { useState } from "react";
import { LoginForm } from "./components/LoginForm";
import { RegisterForm } from "./components/RegisterForm";
import "./styles.css";

export type AuthMode = "login" | "register";

export interface AuthAppProps {
  /** Autentica via host (AuthContext); deve lançar em caso de erro. */
  onLogin: (email: string, password: string) => Promise<void>;
  /** Cria conta via host; deve lançar em caso de erro. */
  onRegister: (input: RegisterInput) => Promise<void>;
  defaultMode?: AuthMode;
}

export default function AuthApp({
  onLogin,
  onRegister,
  defaultMode = "login",
}: AuthAppProps) {
  const [mode, setMode] = useState<AuthMode>(defaultMode);

  return (
    <div className="auth cm-animate-in">
      <div>
        <div className="auth__logo">
          Conta<span>+</span>
        </div>
        <p className="auth__sub">As finanças do casal, sem brigas. 💚</p>
      </div>

      <SegmentedControl<AuthMode>
        value={mode}
        onChange={setMode}
        options={[
          { value: "login", label: "Entrar" },
          { value: "register", label: "Criar conta" },
        ]}
      />

      <Card>
        {mode === "login" ? (
          <LoginForm onLogin={onLogin} />
        ) : (
          <RegisterForm onRegister={onRegister} />
        )}
      </Card>

      <p className="auth__hint">
        {mode === "login"
          ? "Demo: ana@contamais.app · senha 123456"
          : "Ao criar a conta, um novo lar é aberto para o casal."}
      </p>
    </div>
  );
}
