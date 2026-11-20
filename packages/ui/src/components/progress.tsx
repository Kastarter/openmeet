"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cva } from "class-variance-authority";
import * as React from "react";

import { cn } from "../lib/utils";

export type ProgressType = "linear" | "circular" | "half" | "segmented";
export type ProgressVariant = "default" | "success" | "warning" | "destructive" | "info" | "gradient";
export type ProgressSize = "sm" | "md" | "lg";
export type LabelPosition = "none" | "inline" | "tooltip";

export const progressVariants = cva("", {
  variants: { size: { sm: "h-1.5", md: "h-2", lg: "h-3" } },
  defaultVariants: { size: "md" },
});

export const indicatorVariants = cva(
  "rounded-s-full transition-all duration-300 ease-out motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
        info: "bg-info",
        gradient: "bg-linear-to-r from-primary/60 to-primary",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

const segmentFill: Record<ProgressVariant, string> = {
  default: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  info: "bg-info",
  gradient: "bg-primary",
};

const strokeColor: Record<ProgressVariant, string> = {
  default: "var(--primary)",
  success: "var(--success)",
  warning: "var(--warning)",
  destructive: "var(--destructive)",
  info: "var(--info)",
  gradient: "var(--primary)",
};

const subLabelColor: Record<ProgressVariant, string> = {
  default: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
  gradient: "text-muted-foreground",
};

// Ring geometry per size: outer box in px, stroke width, value text size.
const ringSize: Record<ProgressSize, { box: number; stroke: number; text: string }> = {
  sm: { box: 80, stroke: 6, text: "text-sm" },
  md: { box: 100, stroke: 8, text: "text-base" },
  lg: { box: 120, stroke: 10, text: "text-lg" },
};

export interface ProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  type?: ProgressType;
  /** 0 to 100. */
  value?: number;
  /** Shorthand for type="circular". */
  circular?: boolean;
  /** Segment count; implies type="segmented". */
  segments?: number;
  variant?: ProgressVariant;
  size?: ProgressSize;
  label?: string;
  subLabel?: string;
  showValue?: boolean;
  labelPosition?: LabelPosition;
  valueFormat?: (value: number) => string;
  icon?: React.ReactNode;
  strokeWidth?: number;
  /** Custom indicator color for ring types. */
  color?: string;
  /** Custom track color for ring types. */
  trackColor?: string;
  ref?: React.Ref<HTMLDivElement>;
}

function clamp(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}

export function Progress({
  type,
  value: rawValue = 0,
  circular,
  segments,
  variant = "default",
  size = "md",
  label,
  subLabel,
  showValue = false,
  labelPosition = "inline",
  valueFormat,
  icon,
  strokeWidth,
  color,
  trackColor,
  className,
  ...rest
}: ProgressProps) {
  const value = clamp(rawValue);
  const text = valueFormat ? valueFormat(value) : `${Math.round(value)}%`;
  const kind: ProgressType =
    type ?? (circular ? "circular" : segments !== undefined ? "segmented" : "linear");

  if (kind === "circular" || kind === "half") {
    const half = kind === "half";
    const geo = ringSize[size];
    const stroke = strokeWidth && strokeWidth > 0 ? strokeWidth : geo.stroke;
    const r = (geo.box - stroke * 3) / 2;
    const cx = geo.box / 2;
    const cy = cx;
    const length = 2 * Math.PI * r;
    // A half ring only ever uses half the circumference.
    const span = half ? 0.5 : 1;
    const height = half ? geo.box / 2 + stroke : geo.box;
    const rotate = `rotate(${half ? 180 : -90} ${cx} ${cy})`;

    return (
      <div
        data-slot="progress"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={text}
        aria-label={label || `Progress: ${text}`}
        className={cn("relative flex items-center justify-center", className)}
        style={{ width: geo.box, height }}
        {...rest}
      >
        <svg width={geo.box} height={height} viewBox={`0 0 ${geo.box} ${height}`} className="overflow-visible" aria-hidden="true">
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={trackColor || "color-mix(in srgb, var(--primary) 20%, transparent)"}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={length * (1 - span)}
            transform={rotate}
          />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={color || strokeColor[variant]}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={length}
            strokeDashoffset={length * (1 - (value / 100) * span)}
            transform={rotate}
            className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
          />
        </svg>
        {showValue ? (
          <div className={cn("absolute flex flex-col items-center justify-center", half && "translate-y-[20%]")}>
            <span className={cn("font-medium tracking-tight text-foreground", geo.text)}>{text}</span>
          </div>
        ) : null}
      </div>
    );
  }

  if (kind === "segmented") {
    const count = segments && Number.isFinite(segments) ? Math.max(1, Math.floor(segments)) : 25;
    const filled = Math.round((value / 100) * count);
    return (
      <div data-slot="progress" className={cn("flex w-full flex-col gap-2", className)} {...rest}>
        {label || showValue ? (
          <div className="flex items-center justify-between gap-2 text-sm font-medium text-foreground">
            {label ? <span>{label}</span> : null}
            {showValue ? <span>{text}</span> : null}
          </div>
        ) : null}
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          aria-valuetext={text}
          aria-label={label || `Progress: ${text}`}
          className="flex gap-1"
        >
          {Array.from({ length: count }, (_, i) => (
            <div
              key={i}
              className={cn(
                "h-4 w-1 rounded-full transition-colors duration-200 ease-out motion-reduce:transition-none",
                i < filled ? segmentFill[variant] : "bg-primary/20",
              )}
            />
          ))}
        </div>
      </div>
    );
  }

  const header = label || (showValue && labelPosition === "inline");
  return (
    <BaseProgress.Root
      data-slot="progress"
      value={value}
      aria-label={label || `Progress: ${text}`}
      className={cn("flex w-full flex-col gap-2", className)}
      {...rest}
    >
      {header ? (
        <div className="flex items-center justify-between gap-2">
          {label ? <span className="min-w-0 truncate text-sm font-medium text-foreground">{label}</span> : <span />}
          {showValue && labelPosition === "inline" ? (
            <span className="shrink-0 text-sm font-medium text-foreground">{text}</span>
          ) : null}
        </div>
      ) : null}
      <div className="flex items-center gap-2">
        {icon ? (
          <div className="flex size-6 shrink-0 items-center justify-center rounded-xl border border-dashed border-muted-foreground p-1">
            {icon}
          </div>
        ) : null}
        <BaseProgress.Track
          data-slot="progress-track"
          className={cn(
            "relative flex w-full flex-1 items-center overflow-hidden rounded-full bg-primary/20",
            progressVariants({ size }),
          )}
        >
          <BaseProgress.Indicator
            data-slot="progress-indicator"
            className={cn(indicatorVariants({ variant }), value === 100 && "rounded-full")}
          />
        </BaseProgress.Track>
      </div>
      {subLabel ? <span className={cn("text-sm", subLabelColor[variant])}>{subLabel}</span> : null}
    </BaseProgress.Root>
  );
}
