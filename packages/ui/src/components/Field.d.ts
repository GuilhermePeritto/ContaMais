import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
export declare function Field({ label, error, children, }: {
    label?: string;
    error?: string;
    children: ReactNode;
}): import("react").JSX.Element;
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    hasError?: boolean;
    amount?: boolean;
}
export declare function Input({ hasError, amount, className, ...rest }: InputProps): import("react").JSX.Element;
export declare function Select({ className, ...rest }: SelectHTMLAttributes<HTMLSelectElement>): import("react").JSX.Element;
export declare function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>): import("react").JSX.Element;
