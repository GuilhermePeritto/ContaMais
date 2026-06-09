/** Gráficos leves em SVG — sem dependências externas, ótimos no mobile. */
export interface DonutSlice {
    label: string;
    value: number;
    color: string;
}
export declare function DonutChart({ data, size, thickness, centerLabel, centerValue, }: {
    data: DonutSlice[];
    size?: number;
    thickness?: number;
    centerLabel?: string;
    centerValue?: string;
}): import("react").JSX.Element;
export interface BarGroup {
    label: string;
    values: {
        value: number;
        color: string;
    }[];
}
/** Gráfico de barras agrupadas (ex.: receita vs. despesa por mês). */
export declare function BarChart({ groups, height, formatValue, }: {
    groups: BarGroup[];
    height?: number;
    formatValue?: (v: number) => string;
}): import("react").JSX.Element;
