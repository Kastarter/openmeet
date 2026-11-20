import { type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { type ChartSeries } from '@/components/molecules/charts/LineChart';
import type { ChartDataPoint } from '@/types/data';
declare const radarChartVariants: (props?: ({
    size?: "sm" | "lg" | "default" | "xl" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
export type RadarLegendPosition = 'none' | 'bottom' | 'right';
export type RadarChartDataPoint = ChartDataPoint;
export interface RadarChartProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof radarChartVariants> {
    /** Data points for each axis */
    data: RadarChartDataPoint[];
    /** Series configuration */
    series: ChartSeries[];
    /** Legend position */
    legendPosition?: RadarLegendPosition;
    /** Show tooltip on hover */
    showTooltip?: boolean;
    /** Show grid lines */
    showGrid?: boolean;
    /** Show axis labels */
    showAxisLabels?: boolean;
    /** Show value ticks on radius axis */
    showRadiusTicks?: boolean;
    /** Custom domain for values [min, max] */
    domain?: [number, number];
    /** Fill opacity for radar areas */
    fillOpacity?: number;
    /** Stroke width for radar lines */
    strokeWidth?: number;
    /** Accessible label for screen readers */
    'aria-label'?: string;
}
declare function RadarChart({ data, series, legendPosition, showTooltip, showGrid, showAxisLabels, showRadiusTicks, domain, fillOpacity, strokeWidth, size, className, 'aria-label': ariaLabel, ...props }: RadarChartProps): React.JSX.Element;
declare namespace RadarChart {
    var displayName: string;
}
export { RadarChart, radarChartVariants };
