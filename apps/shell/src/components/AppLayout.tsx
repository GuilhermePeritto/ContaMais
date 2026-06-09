import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAccounts } from "../context/AccountContext";
import { useAuth } from "../context/AuthContext";
import { usePrivacy } from "../context/PrivacyContext";
import { useTheme } from "../context/ThemeContext";
import { MonthSwitcher } from "./MonthSwitcher";

function navClass({ isActive }: { isActive: boolean }) {
  return `app-tab${isActive ? " app-tab--active" : ""}`;
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const { hideValues, toggle: toggleHide } = usePrivacy();
  const { activeAccount } = useAccounts();
  const navigate = useNavigate();

  const initials = (user?.name ?? "?").slice(0, 1).toUpperCase();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-greet">
          <div className="app-avatar">{initials}</div>
          <div>
            <div className="app-greet__hi">Olá,</div>
            <div className="app-greet__name">{user?.name} 👋</div>
          </div>
          <div className="app-actions">
            <button
              className="cm-iconbtn"
              onClick={toggleHide}
              aria-label={hideValues ? "Mostrar valores" : "Ocultar valores"}
              title={hideValues ? "Mostrar valores" : "Ocultar valores"}
            >
              {hideValues ? "🙈" : "👁️"}
            </button>
            <button
              className="cm-iconbtn"
              onClick={toggleTheme}
              aria-label="Alternar tema"
              title="Alternar tema"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <button
              className="cm-iconbtn"
              onClick={logout}
              aria-label="Sair"
              title="Sair"
            >
              ⎋
            </button>
          </div>
        </div>

        <button className="acct-chip" onClick={() => navigate("/contas")}>
          <span className="acct-chip__icon">{activeAccount?.icon ?? "💰"}</span>
          <span style={{ textAlign: "left" }}>
            <span className="acct-chip__name">
              {activeAccount?.name ?? "Selecione uma conta"}
            </span>
            <br />
            <span className="acct-chip__meta">
              {activeAccount
                ? `${activeAccount.memberCount} ${activeAccount.memberCount > 1 ? "membros" : "membro"} · trocar conta`
                : "toque para gerenciar"}
            </span>
          </span>
          <span className="acct-chip__chevron">⌄</span>
        </button>

        <MonthSwitcher />
      </header>

      <main className="app-content cm-scroll">
        <Outlet />
      </main>

      <nav className="app-tabbar">
        <NavLink to="/" end className={navClass}>
          <span className="app-tab__icon">🏠</span>
          Início
        </NavLink>
        <NavLink to="/transacoes" className={navClass}>
          <span className="app-tab__icon">📋</span>
          Lançar
        </NavLink>

        <div className="app-tab app-tab--fab">
          <button
            className="app-tab__fab"
            aria-label="Adicionar lançamento"
            onClick={() =>
              navigate("/transacoes", { state: { quickAdd: Date.now() } })
            }
          >
            +
          </button>
        </div>

        <NavLink to="/relatorios" className={navClass}>
          <span className="app-tab__icon">📊</span>
          Relatórios
        </NavLink>
        <NavLink to="/contas" className={navClass}>
          <span className="app-tab__icon">👛</span>
          Contas
        </NavLink>
      </nav>
    </div>
  );
}
