"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";

import { cn } from "../lib/utils";
import {
  FieldShell,
  needsFieldShell,
  splitFieldProps,
  type FieldShortcutProps,
} from "./field";

export type InputSize = "xs" | "sm" | "md" | "lg";
export type InputShape = "rounded" | "round";
export type InputState = "default" | "success" | "destructive";

// Shared by Input and Textarea so both controls read the same.
export const inputSurfaceClasses =
  "border border-input bg-white text-foreground shadow-xs outline-none dark:bg-white/4 " +
  "transition-[color,border-color,box-shadow] duration-200 ease-out motion-reduce:transition-none " +
  "placeholder:text-muted-foreground " +
  "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const inputStateMap: Record<InputState, string> = {
  default: "",
  success: "border-success ring-[3px] ring-success/20",
  destructive: "border-destructive ring-[3px] ring-destructive/20",
};

// md stays 16px below the md breakpoint so iOS does not zoom on focus.
const sizeClasses: Record<InputSize, string> = {
  xs: "h-[26px] px-3 py-0.5 text-sm",
  sm: "h-8 px-3 py-1 text-sm",
  md: "h-9 px-3 py-1 text-base md:text-sm",
  lg: "h-10 px-3 py-1 text-base",
};

const shapeClasses: Record<InputShape, string> = {
  rounded: "rounded-xl",
  round: "rounded-full",
};

const iconSizeClasses: Record<InputSize, string> = {
  xs: "[&_svg:not([class*='size-'])]:size-4",
  sm: "[&_svg:not([class*='size-'])]:size-4",
  md: "[&_svg:not([class*='size-'])]:size-5",
  lg: "[&_svg:not([class*='size-'])]:size-5",
};

const addonClasses =
  "inline-flex shrink-0 items-center border border-border bg-muted px-3 text-base text-muted-foreground md:text-sm";

interface InputControlProps extends Omit<React.ComponentProps<"input">, "size"> {
  /** Height and text size. Defaults to md. */
  size?: InputSize;
  /** Corner style. Defaults to rounded. */
  shape?: InputShape;
  /** Validation look. */
  state?: InputState;
  /** Icon inside the input at the inline start. */
  startIcon?: React.ReactNode;
  /** Icon inside the input at the inline end. */
  endIcon?: React.ReactNode;
  /** Attached box before the input, such as "https://". */
  startAddon?: React.ReactNode;
  /** Attached box after the input, such as ".com". */
  endAddon?: React.ReactNode;
  /** Adds a visible ring around the border. */
  hasOutline?: boolean;
  /** "ai" adds a soft brand glow around the input. */
  appearance?: "default" | "ai";
  /** Pulses the ai glow. Implied while loading. */
  animated?: boolean;
  /** Shows a spinner at the inline end. */
  loading?: boolean;
}

export interface InputProps extends Omit<InputControlProps, "required">, FieldShortcutProps {}

function InputControl({
  className,
  type,
  size = "md",
  shape = "rounded",
  state = "default",
  startIcon,
  endIcon,
  startAddon,
  endAddon,
  hasOutline,
  appearance = "default",
  animated,
  loading,
  ...props
}: InputControlProps) {
  const isAi = appearance === "ai";
  const trailing = loading ? (
    <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
  ) : (
    endIcon
  );
  const hasStart = startIcon != null;
  const hasEnd = trailing != null;
  const decorated = hasStart || hasEnd || startAddon != null || endAddon != null || isAi;

  const inputClass = cn(
    "w-full min-w-0",
    inputSurfaceClasses,
    "read-only:cursor-default read-only:border-border read-only:bg-muted disabled:pointer-events-none disabled:bg-muted",
    "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
    sizeClasses[size],
    shapeClasses[shape],
    inputStateMap[state],
    hasOutline && "border-border ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring",
    isAi && state === "default" && "border-primary/40",
    hasStart && "ps-11",
    hasEnd && "pe-11",
    startAddon != null && "rounded-s-none",
    endAddon != null && "rounded-e-none",
    !decorated && className,
  );

  const input = (
    <input
      data-slot="input"
      data-size={size}
      data-state={state}
      type={type}
      aria-busy={loading || undefined}
      className={inputClass}
      {...props}
    />
  );

  if (!decorated) return input;

  const slot = cn(
    "pointer-events-none absolute top-1/2 inline-flex -translate-y-1/2 items-center justify-center leading-none text-muted-foreground",
    "[&>button]:pointer-events-auto",
    iconSizeClasses[size],
  );

  return (
    <div
      data-slot="input-wrapper"
      className={cn(
        "relative flex w-full items-stretch",
        isAi && "rounded-xl",
        isAi && (animated || loading) && "animate-pulse motion-reduce:animate-none",
        isAi && "shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-primary)_15%,transparent)]",
        isAi && shape === "round" && "rounded-full",
        className,
      )}
    >
      {startAddon != null ? (
        <div className={cn(addonClasses, "rounded-s-xl border-e-0")}>{startAddon}</div>
      ) : null}
      <div className="relative min-w-0 flex-1">
        {hasStart ? <span className={cn(slot, "start-3.5")}>{startIcon}</span> : null}
        {input}
        {hasEnd ? <span className={cn(slot, "end-3.5")}>{trailing}</span> : null}
      </div>
      {endAddon != null ? (
        <div className={cn(addonClasses, "rounded-e-xl border-s-0")}>{endAddon}</div>
      ) : null}
    </div>
  );
}

/**
 * Text input. Pass label, description, or error to get a labelled field,
 * or use it bare. Works controlled (value + onChange) or uncontrolled.
 */
function Input(props: InputProps) {
  const [field, control] = splitFieldProps(props);
  if (!needsFieldShell(field)) {
    return <InputControl {...control} required={field.required} />;
  }
  return (
    <FieldShell field={field} disabled={control.disabled} state={control.state}>
      {(fieldProps) => <InputControl {...fieldProps} {...control} state={fieldProps.state} />}
    </FieldShell>
  );
}

Input.displayName = "Input";

export {
  Input,
  iconSizeClasses as inputIconSizeClasses,
  shapeClasses as inputShapeClasses,
  sizeClasses as inputSizeClasses,
  inputStateMap as inputStateClasses,
};
