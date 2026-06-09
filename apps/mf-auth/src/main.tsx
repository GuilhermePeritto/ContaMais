import { api, setToken } from "@contamais/shared";
import "@contamais/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import AuthApp from "./AuthApp";

// Harness standalone — autentica direto contra a API para desenvolver isolado.
// Em integração, o shell injeta onLogin/onRegister vindos do AuthContext.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthApp
      onLogin={async (email, password) => {
        const res = await api.auth.login(email, password);
        setToken(res.token);
        alert(`Login ok: ${res.user.name}`);
      }}
      onRegister={async (input) => {
        const res = await api.auth.register(input);
        setToken(res.token);
        alert(`Conta criada: ${res.user.name}`);
      }}
    />
  </StrictMode>,
);
