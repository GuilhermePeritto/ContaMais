import type { CSSProperties, ReactNode } from "react";
export declare function Badge({ children, tone, }: {
    children: ReactNode;
    tone?: "neutral" | "income" | "expense" | "warning" | "info" | "good" | "danger";
}): import("react").JSX.Element;
export declare function IconBubble({ children, color, bg, size, }: {
    children: ReactNode;
    color?: string;
    bg?: string;
    size?: "md" | "lg";
}): import("react").JSX.Element;
export declare function ProgressBar({ value, color, }: {
    /** 0–100 */
    value: number;
    color?: string;
}): import("react").JSX.Element;
export declare function Stat({ label, value, style, }: {
    label: string;
    value: ReactNode;
    style?: CSSProperties;
}): import("react").JSX.Element;
export declare function Skeleton({ width, height, radius, }: {
    width?: number | string;
    height?: number | string;
    radius?: number | string;
}): import("react").JSX.Element;
export declare function EmptyState({ icon, title, description, action, }: {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
}): import("react").JSX.Element;
export interface SegmentOption<T extends string> {
    value: T;
    label: string;
    tone?: "income" | "expense";
}
export declare function SegmentedControl<T extends string>({ options, value, onChange, }: {
    options: SegmentOption<T>[];
    value: T;
    onChange: (value: T) => void;
}): import("react").JSX.Element;
