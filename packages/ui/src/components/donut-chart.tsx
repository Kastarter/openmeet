"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { cn } from "../lib/utils";

export const DEFAULT_DONUT_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

export const donutChartVariants = cva("relative shrink-0", {
  variants: {
    size: {
      xs: "size-40",
      sm: "size-[200px]",
      md: "size-60",
      lg: "size-[280px]",
    },
  },
  defaultVariants: { size: "md" },
});

type DonutSize = NonNullable<VariantProps<typeof donutChartVariants>["size"]>;

/** Pixel box and the smallest hole left in the middle, per size. */
const SIZES: Record<DonutSize, { box: number; hole: number }> = {
  xs: { box: 160, hole: 50 },
  sm: { box: 200, hole: 60 },
  md: { box: 240, hole: 75 },
  lg: { box: 280, hole: 90 },
};

const VALUE_TEXT: Record<DonutSize, string> = {
  xs: "text-xl",
  sm: "text-2xl",
  md: "text-3xl",
  lg: "text-4xl",
};

export type DonutLegendPosition = "none" | "bottom" | "right";

export interface DonutChartDataPoint {
  value: number;
  /** Full scale for this ring. Defaults to 100. */
  maxValue?: number;
  color?: string;
}

export interface ChartSeries {
  id: string;
  label: string;
  color?: string;
}

export interface DonutChartProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "color">,
    VariantProps<typeof donutChartVariants> {
  data: DonutChartDataPoint[];
  series?: ChartSeries[];
  centerValue?: string | number;
  centerLabel?: string;
  legendPosition?: DonutLegendPosition;
  ringGap?: number;
  ringThickness?: number;
  startAngle?: number;
  showTooltip?: boolean;
  "aria-label"?: string;
}

interface Ring {
  key: string;
  label: string;
  color: string;
  percent: number;
  outer: number;
  inner: number;
}

function finite(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/**
 * Concentric progress rings. Each data point is one ring filled to value / maxValue,
 * outermost first, over a muted track.
 */
export function DonutChart({
  data,
  series,
  centerValue,
  centerLabel,
  legendPosition = "none",
  ringGap = 4,
  ringThickness,
  startAngle = 90,
  showTooltip = true,
  size,
  className,
  "aria-label": ariaLabel,
  ...props
}: DonutChartProps) {
  const sizeKey: DonutSize = size ?? "md";
  const { box, hole } = SIZES[sizeKey];
  const [hovered, setHovered] = React.useState<string | null>(null);

  const rings = React.useMemo<Ring[]>(() => {
    const gap = Math.max(0, finite(ringGap, 4));
    const outerMost = box / 2 - 4;
    const count = data.length;
    const thickness =
      finite(ringThickness, 0) > 0
        ? (ringThickness as number)
        : Math.max(4, Math.floor((outerMost - hole - Math.max(0, count - 1) * gap) / Math.max(1, count)));

    return data.map((point, index) => {
      const entry = series?.[index];
      const max = finite(point.maxValue, 100) > 0 ? (point.maxValue ?? 100) : 100;
      const percent = Math.min(100, Math.max(0, (finite(point.value, 0) / max) * 100));
      const outer = outerMost - index * (thickness + gap);
      return {
        key: entry?.id ?? `ring-${index + 1}`,
        label: entry?.label ?? `Ring ${index + 1}`,
        color:
          point.color ?? entry?.color ?? DEFAULT_DONUT_COLORS[index % DEFAULT_DONUT_COLORS.length],
        percent,
        outer,
        inner: Math.max(0, outer - thickness),
      };
    });
  }, [box, data, hole, ringGap, ringThickness, series]);

  const angle = finite(startAngle, 90);
  const summary =
    ariaLabel ??
    rings.map((ring) => `${ring.label}: ${Math.round(ring.percent)}%`).join(", ");

  const chart = (
    <div
      role="img"
      aria-label={summary}
      data-slot="donut-chart"
      className={cn(donutChartVariants({ size: sizeKey }), legendPosition === "none" && className)}
      {...(legendPosition === "none" ? props : {})}
    >
      {rings.length === 0 ? (
        <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
          No data
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            {rings.map((ring) => {
              const dimmed = hovered !== null && hovered !== ring.key;
              return (
                <Pie
                  key={ring.key}
                  data={[
                    { name: ring.key, value: ring.percent },
                    { name: `${ring.key}:rest`, value: 100 - ring.percent },
                  ]}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={ring.inner}
                  outerRadius={ring.outer}
                  startAngle={angle}
                  endAngle={angle - 360}
                  paddingAngle={0}
                  stroke="none"
                  isAnimationActive={false}
                  onMouseEnter={() => setHovered(ring.key)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <Cell fill={ring.color} opacity={dimmed ? 0.35 : 1} />
                  <Cell fill="var(--muted)" opacity={dimmed ? 0.35 : 1} />
                </Pie>
              );
            })}
            {showTooltip ? (
              <Tooltip
                cursor={false}
                content={({ active, payload }) => {
                  const name = payload?.[0]?.name;
                  if (!active || typeof name !== "string") return null;
                  const ring = rings.find((item) => name.split(":")[0] === item.key);
                  if (!ring) return null;
                  return (
                    <div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-1.5 text-xs shadow-md">
                      <span aria-hidden className="size-2 rounded-full" style={{ background: ring.color }} />
                      <span className="text-muted-foreground">{ring.label}</span>
                      <span className="font-medium text-foreground tabular-nums">
                        {Math.round(ring.percent)}%
                      </span>
                    </div>
                  );
                }}
              />
            ) : null}
          </PieChart>
        </ResponsiveContainer>
      )}
      {centerValue !== undefined || centerLabel ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
        >
          {centerValue !== undefined ? (
            <span className={cn("leading-tight font-semibold text-foreground tabular-nums", VALUE_TEXT[sizeKey])}>
              {centerValue}
            </span>
          ) : null}
          {centerLabel ? (
            <span
              className={cn(
                "font-medium text-muted-foreground",
                sizeKey === "xs" || sizeKey === "sm" ? "text-xs" : "text-sm",
              )}
            >
              {centerLabel}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  if (legendPosition === "none") return chart;

  return (
    <div
      className={cn(
        "flex",
        legendPosition === "right" ? "flex-row items-center gap-4" : "flex-col items-center gap-4",
        className,
      )}
      {...props}
    >
      {chart}
      <ul className={cn("flex gap-3 text-xs", legendPosition === "right" ? "flex-col" : "flex-wrap justify-center")}>
        {rings.map((ring) => (
          <li key={ring.key} className="flex items-center gap-2">
            <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: ring.color }} />
            <span className="text-secondary-foreground">{ring.label}</span>
            <span className="font-medium text-foreground tabular-nums">{Math.round(ring.percent)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
DonutChart.displayName = "DonutChart";
