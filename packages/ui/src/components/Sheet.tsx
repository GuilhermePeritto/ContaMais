import type { ReactNode } from "react";
import { useEffect } from "react";

/** Bottom sheet modal — padrão mobile. Fecha no backdrop e no ESC. */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="cm-sheet__backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="cm-sheet cm-scroll"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cm-sheet__handle" />
        {title && <h2 className="cm-sheet__title">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
