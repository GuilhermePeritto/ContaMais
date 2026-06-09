import { formatMonthLabel } from "@contamais/shared";
import { useMonth } from "../context/MonthContext";

export function MonthSwitcher() {
  const { month, goPrev, goNext } = useMonth();
  return (
    <div className="month-switcher">
      <button
        className="month-switcher__btn"
        onClick={goPrev}
        aria-label="Mês anterior"
      >
        ‹
      </button>
      <span className="month-switcher__label">{formatMonthLabel(month)}</span>
      <button
        className="month-switcher__btn"
        onClick={goNext}
        aria-label="Próximo mês"
      >
        ›
      </button>
    </div>
  );
}
