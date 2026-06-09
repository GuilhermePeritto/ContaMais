import { lazy } from "react";
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
  useLocation,
} from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { RemoteBoundary } from "./components/RemoteBoundary";
import { useAuth } from "./context/AuthContext";
import { useMonth } from "./context/MonthContext";
import { Dashboard } from "./pages/Dashboard";

// Microfrontends carregados sob demanda via Module Federation.
const TransactionsApp = lazy(() => import("transactions/TransactionsApp"));
const ReportsApp = lazy(() => import("reports/ReportsApp"));
const AuthApp = lazy(() => import("auth/AuthApp"));

function TransactionsPage() {
  const { month, bumpRevision } = useMonth();
  const location = useLocation();
  const quickAdd = (location.state as { quickAdd?: number } | null)?.quickAdd;
  return (
    <RemoteBoundary name="Lançamentos">
      <TransactionsApp
        month={month}
        onMutate={bumpRevision}
        openAddSignal={quickAdd}
      />
    </RemoteBoundary>
  );
}

function ReportsPage() {
  const { month } = useMonth();
  return (
    <RemoteBoundary name="Relatórios">
      <ReportsApp month={month} />
    </RemoteBoundary>
  );
}

function AuthPage() {
  const { login, register } = useAuth();
  return (
    <RemoteBoundary name="Autenticação">
      <AuthApp
        onLogin={login}
        onRegister={register}
      />
    </RemoteBoundary>
  );
}

function Protected() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <div className="center-pad">
        <div className="muted">Carregando…</div>
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

export function App() {
  const { user } = useAuth();
  return (
    <Router>
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <AuthPage />}
        />
        <Route element={<Protected />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transacoes" element={<TransactionsPage />} />
          <Route path="/relatorios" element={<ReportsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
