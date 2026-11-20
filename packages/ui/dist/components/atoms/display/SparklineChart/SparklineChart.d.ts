import * as React from 'react';
declare const SPARKLINE_COLOR_ORDER: readonly ["primary", "success", "warning", "destructive", "info"];
type SparklineColor = (typeof SPARKLINE_COLOR_ORDER)[number];
type SparklineDatum = number | {
    value: number;
};
type SparklineRootProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'children' | 'color'>;
export interface SparklineChartProps extends SparklineRootProps {
    data: SparklineDatum[];
    color?: SparklineColor;
    width?: number;
    height?: number;
    strokeWidth?: number;
    curveType?: 'smooth' | 'linear';
    showArea?: boolean;
    decorative?: boolean;
    className?: string;
}
export declare function SparklineChart({ data, color, width, height, strokeWidth, curveType, showArea, decorative, className, title, style, 'aria-label': ariaLabel, ...props }: SparklineChartProps): React.JSX.Element;
export declare namespace SparklineChart {
    var displayName: string;
}
export {};
