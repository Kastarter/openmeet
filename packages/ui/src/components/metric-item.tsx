import { ArrowUp, ArrowUpRight, TrendingUp } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

export type MetricItemType =
  | "simple"
  | "icon-01"
  | "icon-02"
  | "icon-03"
  | "icon-04"
  | "chart-01"
  | "chart-02"
  | "chart-03"
  | "chart-04";
export type MetricTrend = "positive" | "negative";
export type MetricChangeIcon = "arrow" | "trend" | "arrow-right" | "none";

export interface MetricChangeProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
  variant?: "default" | "badge";
  trend?: MetricTrend;
  icon?: MetricChangeIcon;
}

const changeIcons = { arrow: ArrowUp, trend: TrendingUp, "arrow-right": ArrowUpRight } as const;

export function MetricChange({
  value,
  variant = "default",
  trend = "positive",
  icon = "arrow",
  className,
  ...rest
}: MetricChangeProps) {
  const up = trend === "positive";
  const Icon = icon === "none" ? null : changeIcons[icon];
  return (
    <div
      className={cn(
        "inline-flex items-center gap-0.5",
        variant === "badge" && "rounded-md border border-border bg-background px-1.5 py-0.5 shadow-xs",
        className,
      )}
      {...rest}
    >
      {Icon ? (
        <Icon
          aria-hidden="true"
          className={cn(
            variant === "badge" ? "size-3" : "size-4",
            up ? "text-success" : "rotate-180 text-destructive",
          )}
        />
      ) : null}
      <span className="sr-only">{up ? "Increased" : "Decreased"}</span>
      <span
        className={cn(
          "text-sm font-medium",
          variant === "badge" ? "text-secondary-foreground" : up ? "text-success" : "text-destructive",
        )}
      >
        {value}
      </span>
    </div>
  );
}

export interface MetricItemProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  type?: MetricItemType;
  breakpoint?: "mobile" | "desktop";
  changeValue?: string;
  changeTrend?: MetricTrend;
  changeIcon?: MetricChangeIcon;
  /** Text after the change value, e.g. "vs last month". */
  comparisonText?: string;
  /** Shown next to the value when there is no change value. */
  subtitle?: string;
  /** Icon for the icon-* types. */
  icon?: React.ReactNode;
  iconBgColor?: string;
  iconColor?: string;
}

function formatValue(value: string | number) {
  if (typeof value !== "number") return value;
  return (Number.isFinite(value) ? value : 0).toLocaleString();
}

/**
 * A stat tile: label, big value, and an optional change or subtitle.
 * "simple" is text only; the icon-* types add a 48px icon chip on top.
 */
export const MetricItem = React.memo(function MetricItem({
  title,
  value,
  type = "simple",
  breakpoint: _breakpoint,
  changeValue,
  changeTrend = "positive",
  changeIcon,
  comparisonText,
  subtitle,
  icon,
  iconBgColor,
  iconColor,
  className,
  children,
  ...rest
}: MetricItemProps) {
  const hasIcon = type.startsWith("icon-");
  const muted = type === "icon-02" || type === "icon-03" || type === "icon-04";

  return (
    <div
      data-slot="metric-item"
      className={cn(
        "relative flex flex-col gap-2 rounded-xl border border-border bg-background p-5 shadow-xs transition-shadow duration-200 ease-out hover:shadow-sm motion-reduce:transition-none",
        className,
      )}
      {...rest}
    >
      {hasIcon ? (
        <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center overflow-clip rounded-full",
            !iconBgColor && (muted ? "bg-muted" : "bg-success/10"),
            !iconColor && (muted ? "text-secondary-foreground" : "text-success"),
          )}
          style={{ backgroundColor: iconBgColor, color: iconColor }}
        >
          {icon ?? <TrendingUp className="size-6" />}
        </div>
      ) : null}
      <div className="flex w-full flex-col gap-2">
        <p className={cn("text-sm text-muted-foreground", hasIcon ? "font-semibold" : "font-medium")}>{title}</p>
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <p className="text-3xl font-semibold text-foreground">{formatValue(value)}</p>
          {changeValue && comparisonText ? (
            <div className="flex items-center gap-2">
              <MetricChange value={changeValue} trend={changeTrend} icon="arrow" />
              <span className="text-sm font-medium text-muted-foreground">{comparisonText}</span>
            </div>
          ) : changeValue ? (
            <MetricChange value={changeValue} trend={changeTrend} icon={changeIcon ?? "arrow-right"} variant="badge" />
          ) : subtitle ? (
            <span className="text-sm font-medium text-muted-foreground">{subtitle}</span>
          ) : null}
        </div>
      </div>
      {children}
    </div>
  );
});
