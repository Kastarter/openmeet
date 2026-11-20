"use client";

import * as React from "react";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";

import { cn } from "../lib/utils";
import {
  FieldDescription,
  FieldError,
  useFieldContextOptional,
  type FieldShortcutProps,
} from "./field";

export type RadioGroupVariant = "default" | "card" | "pill" | "stacked";
export type RadioGroupColor = "primary" | "secondary" | "success" | "warning" | "info" | "destructive";
export type RadioGroupSize = "sm" | "md" | "lg";

export interface RadioGroupItem {
  /** Value reported to onValueChange. */
  value: string;
  /** Main text. */
  label: string;
  disabled?: boolean;
  /** Short muted text after the label, such as a price. */
  subtext?: string;
  /** Supporting line under the label. */
  description?: string;
  /** Leading icon, shown in card and pill variants. */
  icon?: React.ReactNode;
  /** Badge next to the label in the card variant. */
  badge?: React.ReactNode;
}

// Per size: the outer circle, the selected pip inside it, and the label text.
const radioScale: Record<RadioGroupSize, { circle: string; pip: string; label: string }> = {
  sm: { circle: "size-4", pip: "size-1.5", label: "text-sm" },
  md: { circle: "size-5", pip: "size-2", label: "text-sm" },
  lg: { circle: "size-6", pip: "size-2.5", label: "text-base" },
};

const colorOn: Record<RadioGroupColor, { dot: string; border: string; fill: string }> = {
  primary: { dot: "data-[checked]:bg-primary", border: "has-[[data-checked]]:border-primary", fill: "has-[[data-checked]]:bg-primary has-[[data-checked]]:text-primary-foreground" },
  secondary: { dot: "data-[checked]:bg-secondary", border: "has-[[data-checked]]:border-secondary", fill: "has-[[data-checked]]:bg-secondary has-[[data-checked]]:text-secondary-foreground" },
  success: { dot: "data-[checked]:bg-success", border: "has-[[data-checked]]:border-success", fill: "has-[[data-checked]]:bg-success has-[[data-checked]]:text-primary-foreground" },
  warning: { dot: "data-[checked]:bg-warning", border: "has-[[data-checked]]:border-warning", fill: "has-[[data-checked]]:bg-warning has-[[data-checked]]:text-primary-foreground" },
  info: { dot: "data-[checked]:bg-info", border: "has-[[data-checked]]:border-info", fill: "has-[[data-checked]]:bg-info has-[[data-checked]]:text-primary-foreground" },
  destructive: { dot: "data-[checked]:bg-destructive", border: "has-[[data-checked]]:border-destructive", fill: "has-[[data-checked]]:bg-destructive has-[[data-checked]]:text-primary-foreground" },
};

const gapClasses = { sm: "gap-2", md: "gap-3", lg: "gap-4" } as const;

export interface RadioGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "color">,
    Omit<FieldShortcutProps, "topRight" | "bottomRight"> {
  /** Options to render. */
  items: RadioGroupItem[];
  /** Controlled value. */
  value?: string;
  /** Starting value when uncontrolled. */
  defaultValue?: string;
  /** Called with the newly chosen value. */
  onValueChange?: (value: string) => void;
  variant?: RadioGroupVariant;
  size?: RadioGroupSize;
  orientation?: "horizontal" | "vertical";
  gap?: "sm" | "md" | "lg";
  color?: RadioGroupColor;
  /** Muted background for the card variant. */
  filled?: boolean;
  disabled?: boolean;
  /** Form field name. */
  name?: string;
  ref?: React.Ref<HTMLDivElement>;
}

interface IndicatorProps {
  size: RadioGroupSize;
  color: RadioGroupColor;
  className?: string;
  value: string;
  disabled?: boolean;
}

function RadioDot({ size, color, className, value, disabled }: IndicatorProps) {
  return (
    <Radio.Root
      value={value}
      disabled={disabled}
      data-slot="radio"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border-2 border-border bg-background outline-none",
        "transition-[background-color,border-color,box-shadow] duration-150 motion-reduce:transition-none",
        "data-[checked]:border-transparent",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "not-data-[disabled]:not-data-[checked]:group-hover/radio:border-primary",
        radioScale[size].circle,
        colorOn[color].dot,
        className,
      )}
    >
      <Radio.Indicator
        keepMounted
        className={cn(
          "rounded-full bg-primary-foreground transition-[scale] duration-150 ease-out motion-reduce:transition-none",
          "data-[unchecked]:scale-0 data-[checked]:scale-100",
          radioScale[size].pip,
        )}
      />
    </Radio.Root>
  );
}

function ItemText({ item, size }: { item: RadioGroupItem; size: RadioGroupSize }) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className={cn("font-medium select-none", radioScale[size].label)}>
        {item.label}
        {item.subtext ? (
          <span className="ms-1 font-normal text-muted-foreground">{item.subtext}</span>
        ) : null}
      </span>
      {item.description ? (
        <span className={cn("text-muted-foreground select-none", radioScale[size].label)}>
          {item.description}
        </span>
      ) : null}
    </span>
  );
}

/**
 * Single choice from a list of options given as items. Arrow keys move
 * between options. Works controlled (value + onValueChange) or uncontrolled.
 */
function RadioGroup({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = "default",
  size = "sm",
  orientation = "horizontal",
  gap = "md",
  color = "primary",
  filled,
  disabled = false,
  name,
  required,
  label,
  labelIcon,
  description,
  error,
  fieldClassName,
  className,
  ...props
}: RadioGroupProps) {
  const field = useFieldContextOptional();
  const invalid = Boolean(error) || field?.state === "destructive";
  const effectiveColor: RadioGroupColor = invalid ? "destructive" : color;
  const vertical = variant === "stacked" || orientation === "vertical";
  const legendId = React.useId();
  const descriptionId = React.useId();
  const errorId = React.useId();

  const describedBy =
    [description && !error ? descriptionId : null, error ? errorId : null].filter(Boolean).join(" ") ||
    props["aria-describedby"];

  const group = (
    <BaseRadioGroup<string>
      data-slot="radio-group"
      data-variant={variant}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next)}
      disabled={disabled}
      name={name}
      required={required}
      aria-labelledby={label ? legendId : props["aria-labelledby"]}
      aria-invalid={invalid || undefined}
      className={cn("flex", vertical ? "flex-col" : "flex-row flex-wrap", gapClasses[gap], className)}
      {...props}
      aria-describedby={describedBy}
    >
      {items.map((item) => {
        const itemDisabled = disabled || item.disabled;
        const colors = colorOn[effectiveColor];

        if (variant === "card" || variant === "stacked") {
          return (
            <label
              key={item.value}
              data-slot="radio-group-item"
              data-variant={variant}
              className={cn(
                "group/radio relative box-border flex cursor-pointer items-center rounded-lg border border-border bg-card",
                "transition-[border-color,box-shadow,background-color] duration-150 motion-reduce:transition-none",
                colors.border,
                size === "lg" ? "gap-4 p-4" : "gap-3 p-3",
                filled && "bg-muted/50",
                itemDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "not-has-[[data-checked]]:hover:border-muted-foreground/30 not-has-[[data-checked]]:hover:shadow-sm",
                vertical && "w-full",
              )}
            >
              {item.icon ? (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground [&_svg]:size-5">
                  {item.icon}
                </span>
              ) : null}
              <span className="flex min-w-0 flex-1 items-center gap-2 text-foreground">
                <ItemText item={item} size={size} />
                {item.badge}
              </span>
              <RadioDot value={item.value} disabled={item.disabled} size={size} color={effectiveColor} />
            </label>
          );
        }

        if (variant === "pill") {
          return (
            <label
              key={item.value}
              data-slot="radio-group-item"
              data-variant="pill"
              className={cn(
                "group/radio inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-full border border-border bg-background",
                "transition-colors duration-150 motion-reduce:transition-none",
                "has-[[data-checked]]:border-transparent",
                colors.fill,
                size === "lg" ? "px-4 py-3" : "px-3 py-2.5",
                itemDisabled
                  ? "cursor-not-allowed opacity-50"
                  : "not-has-[[data-checked]]:hover:border-muted-foreground/30",
              )}
            >
              <RadioDot
                value={item.value}
                disabled={item.disabled}
                size={size}
                color={effectiveColor}
                className="data-[checked]:bg-background"
              />
              {item.icon ? <span className="[&_svg]:size-4">{item.icon}</span> : null}
              <span className={cn("font-medium select-none", radioScale[size].label)}>{item.label}</span>
            </label>
          );
        }

        return (
          <label
            key={item.value}
            data-slot="radio-group-item"
            data-variant="default"
            className={cn(
              "group/radio inline-flex min-h-11 cursor-pointer items-start gap-3 text-foreground transition-colors motion-reduce:transition-none",
              itemDisabled && "cursor-not-allowed opacity-50",
            )}
          >
            <span className={cn("flex items-center", size === "lg" ? "h-6" : "h-5")}>
              <RadioDot value={item.value} disabled={item.disabled} size={size} color={effectiveColor} />
            </span>
            <ItemText item={item} size={size} />
          </label>
        );
      })}
    </BaseRadioGroup>
  );

  if (!label && !description && !error) return group;

  return (
    <div className={cn("flex flex-col gap-1.5", fieldClassName)}>
      {label ? (
        <div id={legendId} className="text-sm leading-5 font-medium text-foreground">
          {label}
          {required ? (
            <span aria-hidden="true" className="ms-0.5 text-destructive">
              *
            </span>
          ) : null}
          {labelIcon ? (
            <span className="ms-1 inline-flex align-middle text-muted-foreground">{labelIcon}</span>
          ) : null}
        </div>
      ) : null}
      {group}
      {error ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : description ? (
        <FieldDescription id={descriptionId}>{description}</FieldDescription>
      ) : null}
    </div>
  );
}

RadioGroup.displayName = "RadioGroup";

export { RadioGroup };
