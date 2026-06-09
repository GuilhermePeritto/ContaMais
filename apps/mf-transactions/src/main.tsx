import { currentMonth } from "@contamais/shared";
import "@contamais/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import TransactionsApp from "./TransactionsApp";

// Harness standalone — para desenvolver o microfrontend isoladamente.
// Em produção/integração ele é consumido pelo shell via Module Federation.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div style={{ maxWidth: 480, margin: "0 auto", padding: 20 }}>
      <p style={{ color: "var(--c-text-muted)", fontSize: 13 }}>
        Modo isolado · faça login pelo shell para que as chamadas autenticadas
        funcionem.
      </p>
      <TransactionsApp month={currentMonth()} />
    </div>
  </StrictMode>,
);
