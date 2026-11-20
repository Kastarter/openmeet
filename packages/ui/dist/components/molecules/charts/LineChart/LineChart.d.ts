import { type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import type { ChartDataPoint, ChartSeries } from '@/types/data';
import { sanitizeChartKey } from '../chart-data';
declare const DEFAULT_CHART_COLORS: ("var(--chart-1)" | "var(--chart-2)" | "var(--chart-3)" | "var(--chart-4)" | "var(--chart-5)")[];
declare const lineChartVariants: (props?: ({
    size?: "sm" | "lg" | "default" | "xl" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
export type { ChartDataPoint, ChartSeries };
export type LegendPosition = 'none' | 'top' | 'right';
export interface LineChartProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof lineChartVariants> {
    /** Data points for the chart */
    data: ChartDataPoint[];
    /** Series configuration */
    series: ChartSeries[];
    /** Show Y-axis labels and grid lines */
    showYAxis?: boolean;
    /** Show X-axis labels */
    showXAxis?: boolean;
    /** Y-axis label (title) */
    yAxisLabel?: string;
    /** X-axis label (title) */
    xAxisLabel?: string;
    /** Legend position */
    legendPosition?: LegendPosition;
    /** Custom Y-axis tick values */
    yAxisTicks?: number[];
    /** Format function for Y-axis values */
    yAxisFormat?: (value: number) => string;
    /** Show area fill under lines */
    showArea?: boolean;
    /** Stroke width for lines */
    strokeWidth?: number;
    /** Show dots on data points */
    showDots?: boolean;
    /** Curve type for lines */
    curveType?: 'linear' | 'smooth';
    /** Show tooltip on hover */
    showTooltip?: boolean;
    /** Accessible label for screen readers */
    'aria-label'?: string;
}
declare const sanitizeKey: typeof sanitizeChartKey;
/** Shared legend component for all charts */
declare const WrapperChartLegend: ({ series, position, maxLabelWidth, onSeriesHover, highlightedSeries, }: {
    series: ChartSeries[];
    position: "top" | "right";
    /** Max width for legend labels before truncation (default: 120px) */
    maxLabelWidth?: number;
    /** Callback when a legend item is hovered (null on mouse leave) */
    onSeriesHover?: (seriesId: string | null) => void;
    /** Currently highlighted series id */
    highlightedSeries?: string | null;
}) => React.JSX.Element;
declare function LineChart({ data, series, showYAxis, showXAxis, yAxisLabel, xAxisLabel, legendPosition, yAxisTicks, yAxisFormat, showArea, strokeWidth, showDots, curveType, showTooltip, size, className, 'aria-label': ariaLabel, ...props }: LineChartProps): React.JSX.Element;
declare namespace LineChart {
    var displayName: string;
}
export { DEFAULT_CHART_COLORS, LineChart, lineChartVariants, sanitizeKey, WrapperChartLegend as ChartLegend, };
