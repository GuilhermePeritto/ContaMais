import type { HTMLAttributes } from "react";
export interface CardProps extends HTMLAttributes<HTMLDivElement> {
    variant?: "default" | "flush" | "gradient";
}
export declare function Card({ variant, className, ...rest }: CardProps): import("react").JSX.Element;
