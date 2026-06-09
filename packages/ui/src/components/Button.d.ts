import type { ButtonHTMLAttributes, ReactNode } from "react";
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "md" | "sm";
    block?: boolean;
    leftIcon?: ReactNode;
}
export declare function Button({ variant, size, block, leftIcon, className, children, ...rest }: ButtonProps): import("react").JSX.Element;
