"use client";

import * as React from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { Slider as BaseSlider } from "@base-ui/react/slider";

import { cn } from "../lib/utils";
import { FieldError, type FieldShortcutProps } from "./field";

export type SliderSize = "sm" | "md" | "lg";
export type SliderColor = "primary" | "info" | "success" | "warning" | "destructive";
export type SliderDirection = "ltr" | "rtl";
export type SliderLabelMode = "none" | "bottom" | "floating";
export type SliderMode = "single" | "range";

const trackSizes: Record<SliderSize, string> = {
  sm: "h-1.5",
  md: "h-2",
  lg: "h-3",
};

const palette: Record<SliderColor, { range: string; track: string; thumb: string }> = {
  primary: { range: "bg-primary", track: "bg-muted", thumb: "border-primary ring-primary/20" },
  info: { range: "bg-info", track: "bg-info/20", thumb: "border-info ring-info/20" },
  success: { range: "bg-success", track: "bg-success/20", thumb: "border-success ring-success/20" },
  warning: { range: "bg-warning", track: "bg-warning/20", thumb: "border-warning ring-warning/20" },
  destructive: { range: "bg-destructive", track: "bg-destructive/20", thumb: "border-destructive ring-destructive/20" },
};

type RootProps = BaseSlider.Root.Props<number | readonly number[]>;

export interface SliderProps
  extends Omit<RootProps, "onValueChange" | "className" | "dir" | "color">,
    Omit<FieldShortcutProps, "required"> {
  className?: string;
  /** Text direction. Read from the document when left out. */
  dir?: SliderDirection;
  /** single has one thumb, range has two. Arrays in value also set the count. */
  mode?: SliderMode;
  /** Track thickness. */
  size?: SliderSize;
  color?: SliderColor;
  /** Where to show the current value: nowhere, under the thumb, or above it. */
  labelMode?: SliderLabelMode;
  /** Formats values for display. */
  valueFormat?: (value: number) => string;
  /** Prints min and max at the ends. */
  showMinMax?: boolean;
  /** Helper text under the slider. */
  hint?: string;
  /** Always called with an array, one entry per thumb. */
  onValueChange?: (value: number[]) => void;
}

const asArray = (value: number | readonly number[] | undefined): number[] | undefined =>
  value === undefined ? undefined : typeof value === "number" ? [value] : [...value];

/**
 * Pick a number, or a range with two thumbs, by dragging or with arrow keys.
 * aria-label names the thumb for screen readers.
 */
function Slider({
  className,
  dir,
  mode = "single",
  size = "md",
  color = "primary",
  labelMode = "none",
  valueFormat,
  showMinMax,
  hint,
  onValueChange,
  label,
  labelIcon,
  topRight,
  description,
  bottomRight,
  error,
  fieldClassName,
  value,
  defaultValue,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  ...props
}: SliderProps) {
  const controlled = asArray(value);
  const [internal, setInternal] = React.useState<number[]>(
    () => asArray(defaultValue) ?? (mode === "range" ? [min, max] : [min]),
  );
  const current = controlled ?? internal;
  const thumbCount = Math.max(current.length, mode === "range" ? 2 : 1);
  const format = valueFormat ?? ((n: number) => String(n));
  const colors = palette[error ? "destructive" : color];
  const labelId = React.useId();
  const helperId = React.useId();
  const helper = error ?? description ?? hint;

  const handleChange = (next: number | readonly number[]) => {
    const list = asArray(next) ?? [];
    if (!controlled) setInternal(list);
    onValueChange?.(list);
  };

  const root = (
    <BaseSlider.Root
      data-slot="slider"
      data-size={size}
      data-color={color}
      value={value}
      defaultValue={defaultValue ?? (mode === "range" ? [min, max] : undefined)}
      min={min}
      max={max}
      onValueChange={handleChange}
      aria-labelledby={label ? labelId : undefined}
      className={cn("w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-auto", !label && className)}
      {...props}
    >
      <BaseSlider.Control
        data-slot="slider-control"
        className={cn(
          "group/slider relative flex w-full touch-none items-center select-none",
          "data-[disabled]:opacity-50",
          "data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
          // Room for the thumb, which is taller than the track.
          "min-h-5 data-[orientation=vertical]:min-w-5",
        )}
      >
        <BaseSlider.Track
          data-slot="slider-track"
          className={cn(
            "relative w-full rounded-full select-none",
            "origin-center transition-transform duration-200 ease-out motion-reduce:transition-none",
            "data-[orientation=horizontal]:group-hover/slider:scale-y-150 data-[orientation=vertical]:group-hover/slider:scale-x-150",
            "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2",
            "motion-reduce:group-hover/slider:scale-100",
            trackSizes[size],
            colors.track,
          )}
        >
          <BaseSlider.Indicator
            data-slot="slider-range"
            className={cn("rounded-full select-none", colors.range)}
          />
        </BaseSlider.Track>
        {Array.from({ length: thumbCount }, (_, index) => (
          <BaseSlider.Thumb
            key={index}
            index={thumbCount > 1 ? index : undefined}
            data-slot="slider-thumb"
            aria-describedby={helper ? helperId : undefined}
            getAriaLabel={
              ariaLabel
                ? (i: number) => (thumbCount > 1 ? `${ariaLabel} ${i === 0 ? "start" : "end"}` : ariaLabel)
                : undefined
            }
            className={cn(
              "relative block size-5 shrink-0 rounded-full border-2 bg-background shadow-sm outline-none select-none",
              "transition-[color,box-shadow,scale] duration-150 ease-out motion-reduce:transition-none",
              "hover:scale-110 hover:ring-4 focus-visible:scale-110 focus-visible:ring-4 active:scale-105",
              "data-[dragging]:scale-110 data-[dragging]:shadow-md",
              "motion-reduce:hover:scale-100 motion-reduce:focus-visible:scale-100 motion-reduce:active:scale-100 motion-reduce:data-[dragging]:scale-100",
              "data-[disabled]:pointer-events-none",
              // Bigger touch area than the visible 20px thumb.
              "before:absolute before:-inset-3 before:rounded-full before:content-['']",
              colors.thumb,
                  )}
          >
            {labelMode !== "none" && current[index] !== undefined ? (
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute start-1/2 -translate-x-1/2 rounded-md text-xs font-medium whitespace-nowrap tabular-nums rtl:translate-x-1/2",
                  labelMode === "floating"
                    ? "bottom-full mb-2 bg-foreground px-1.5 py-0.5 text-background shadow-sm"
                    : "top-full mt-2 text-muted-foreground",
                )}
              >
                {format(current[index])}
              </span>
            ) : null}
          </BaseSlider.Thumb>
        ))}
      </BaseSlider.Control>
      {showMinMax ? (
        <div
          aria-hidden="true"
          className={cn(
            "flex justify-between text-xs text-muted-foreground tabular-nums",
            labelMode === "bottom" ? "mt-7" : "mt-2",
          )}
        >
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      ) : null}
    </BaseSlider.Root>
  );

  const withDir = dir ? <DirectionProvider direction={dir}>{root}</DirectionProvider> : root;

  if (!label && !helper && !topRight && !bottomRight) return withDir;

  return (
    <div className={cn("flex w-full flex-col gap-2", fieldClassName, label ? className : undefined)}>
      {label || topRight ? (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <span id={labelId} className="text-sm leading-5 font-medium text-foreground">
              {label}
              {labelIcon ? (
                <span className="ms-1 inline-flex align-middle text-muted-foreground">{labelIcon}</span>
              ) : null}
            </span>
          ) : (
            <span />
          )}
          {topRight ? <span className="text-xs leading-5 text-muted-foreground">{topRight}</span> : null}
        </div>
      ) : null}
      {withDir}
      {helper || bottomRight ? (
        <div className={cn("flex items-start justify-between gap-2", labelMode === "bottom" && !showMinMax && "mt-5")}>
          {error ? (
            <FieldError id={helperId}>{error}</FieldError>
          ) : helper ? (
            <p id={helperId} className="text-sm leading-5 text-muted-foreground">
              {helper}
            </p>
          ) : (
            <span />
          )}
          {bottomRight ? (
            <span className="ms-auto text-xs leading-5 text-muted-foreground">{bottomRight}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

Slider.displayName = "Slider";

export { Slider };
