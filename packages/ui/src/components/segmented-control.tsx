"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import * as React from "react";

import { cn } from "../lib/utils";

/** One choice in a SegmentedControl. */
export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
  /** Small icon before the label. */
  icon?: React.ReactNode;
  /** Second line, shown only by the "cards" variant. */
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  value: T;
  onValueChange: (value: T) => void;
  options: ReadonlyArray<SegmentedControlOption<T>>;
  /**
   * "segmented": compact pill track (default).
   * "cards": bordered cards with an optional description, one per column.
   */
  variant?: "segmented" | "cards";
  /** Submits the value under this name in a native form. */
  name?: string;
  disabled?: boolean;
  /** Stretch segments to fill the row. */
  fullWidth?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

/**
 * Single choice control with radio group semantics: one tab stop, arrow keys
 * move and select. Use it instead of a native select for 2 to 4 options.
 *
 * @example <SegmentedControl aria-label="Meeting type" value={type} onValueChange={setType} options={[{ value: "regular", label: "Meeting" }, { value: "webinar", label: "Webinar" }]} />
 */
export function SegmentedControl<T extends string = string>({
  value,
  onValueChange,
  options,
  variant = "segmented",
  name,
  disabled,
  fullWidth,
  id,
  className,
  ...aria
}: SegmentedControlProps<T>) {
  const cards = variant === "cards";
  return (
    <BaseRadioGroup
      id={id}
      name={name}
      value={value}
      disabled={disabled}
      onValueChange={(next) => onValueChange(next as T)}
      data-slot="segmented-control"
      data-variant={variant}
      className={cn(
        cards
          ? "grid w-full gap-2 sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]"
          : "inline-flex max-w-full items-center gap-0.5 rounded-xl border border-border bg-foreground/[0.035] p-0.5 dark:bg-white/4",
        !cards && fullWidth && "flex w-full",
        className,
      )}
      {...aria}
    >
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            "outline-none select-none",
            "transition-[color,background-color,border-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
            "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
            cards
              ? cn(
                  "flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-input bg-card p-3 text-start dark:bg-white/4",
                  "hover:border-foreground/20 focus-visible:ring-[3px] focus-visible:ring-foreground/10",
                  "data-[checked]:border-primary/60 data-[checked]:bg-soft-primary data-[checked]:ring-1 data-[checked]:ring-primary/30",
                  "[&_svg]:mt-0.5 [&_svg]:text-muted-foreground data-[checked]:[&_svg]:text-primary",
                )
              : cn(
                  "inline-flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 text-sm font-medium whitespace-nowrap text-muted-foreground max-sm:h-11 sm:h-8",
                  "hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/10",
                  "data-[checked]:bg-background data-[checked]:text-foreground data-[checked]:shadow-xs dark:data-[checked]:bg-white/10",
                  fullWidth && "flex-1",
                ),
          )}
        >
          {option.icon}
          {cards ? (
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">{option.label}</span>
              {option.description ? (
                <span className="text-xs leading-4 text-muted-foreground">{option.description}</span>
              ) : null}
            </span>
          ) : (
            <span className="truncate">{option.label}</span>
          )}
        </Radio.Root>
      ))}
    </BaseRadioGroup>
  );
}
