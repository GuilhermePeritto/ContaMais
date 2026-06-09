import "@contamais/ui";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { AuthProvider } from "./context/AuthContext";
import { MonthProvider } from "./context/MonthContext";
import { PrivacyProvider } from "./context/PrivacyContext";
import { ThemeProvider } from "./context/ThemeContext";
import "./styles/app.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <PrivacyProvider>
        <AuthProvider>
          <MonthProvider>
            <App />
          </MonthProvider>
        </AuthProvider>
      </PrivacyProvider>
    </ThemeProvider>
  </StrictMode>,
);
