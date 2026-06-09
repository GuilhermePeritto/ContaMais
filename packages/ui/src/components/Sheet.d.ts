import type { ReactNode } from "react";
/** Bottom sheet modal — padrão mobile. Fecha no backdrop e no ESC. */
export declare function Sheet({ open, onClose, title, children, }: {
    open: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
}): import("react").JSX.Element | null;
