import { currentMonth } from "@contamais/shared";
import "@contamais/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ReportsApp from "./ReportsApp";

// Harness standalone — desenvolvimento isolado do microfrontend de Relatórios.
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <div style={{ maxWidth: 480, margin: "0 auto", padding: 20 }}>
      <p style={{ color: "var(--c-text-muted)", fontSize: 13 }}>
        Modo isolado · faça login pelo shell para autenticar as chamadas.
      </p>
      <ReportsApp month={currentMonth()} />
    </div>
  </StrictMode>,
);
