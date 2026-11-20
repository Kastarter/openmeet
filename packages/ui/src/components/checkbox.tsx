"use client";

import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Check, Minus } from "lucide-react";

import { cn } from "../lib/utils";
import { FieldError, useFieldContextOptional, type FieldShortcutProps } from "./field";

export type CheckboxVariant = "primary" | "secondary" | "info" | "success" | "warning" | "destructive";
export type CheckboxSize = "sm" | "md" | "lg";

const boxSizes: Record<CheckboxSize, string> = {
  sm: "size-4 rounded-[4px]",
  md: "size-5 rounded-[5px]",
  lg: "size-6 rounded-[6px]",
};

const markSizes: Record<CheckboxSize, string> = {
  sm: "size-3",
  md: "size-3.5",
  lg: "size-4",
};

// Colors applied while checked or indeterminate.
const onColors: Record<CheckboxVariant, string> = {
  primary:
    "data-[checked]:border-primary data-[checked]:bg-primary data-[checked]:text-primary-foreground data-[checked]:hover:bg-primary/90 data-[indeterminate]:border-primary data-[indeterminate]:bg-primary data-[indeterminate]:text-primary-foreground",
  secondary:
    "data-[checked]:border-border data-[checked]:bg-background data-[checked]:text-foreground data-[checked]:hover:bg-muted data-[indeterminate]:border-border data-[indeterminate]:text-foreground",
  info: "data-[checked]:border-info data-[checked]:bg-info data-[checked]:text-primary-foreground data-[checked]:hover:bg-info/90 data-[indeterminate]:border-info data-[indeterminate]:bg-info data-[indeterminate]:text-primary-foreground",
  success:
    "data-[checked]:border-success data-[checked]:bg-success data-[checked]:text-primary-foreground data-[checked]:hover:bg-success/90 data-[indeterminate]:border-success data-[indeterminate]:bg-success data-[indeterminate]:text-primary-foreground",
  warning:
    "data-[checked]:border-warning data-[checked]:bg-warning data-[checked]:text-primary-foreground data-[checked]:hover:bg-warning/90 data-[indeterminate]:border-warning data-[indeterminate]:bg-warning data-[indeterminate]:text-primary-foreground",
  destructive:
    "data-[checked]:border-destructive data-[checked]:bg-destructive data-[checked]:text-primary-foreground data-[checked]:hover:bg-destructive/90 data-[indeterminate]:border-destructive data-[indeterminate]:bg-destructive data-[indeterminate]:text-primary-foreground",
};

export interface CheckboxProps
  extends Omit<BaseCheckbox.Root.Props, "onCheckedChange" | "className" | "checked" | "defaultChecked" | "required">,
    Omit<FieldShortcutProps, "topRight" | "bottomRight"> {
  className?: string;
  /** Fill color when checked. Turns destructive inside a Field with an error. */
  variant?: CheckboxVariant;
  /** Box size. Defaults to sm (16px). */
  size?: CheckboxSize;
  checked?: boolean;
  defaultChecked?: boolean;
  /** Called with the new checked value. */
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * Checkbox box only. Wrap it in a label with your own text, or pass label,
 * description, or error to get that layout built for you.
 */
function Checkbox({
  className,
  variant: variantProp,
  size = "sm",
  onCheckedChange,
  label,
  labelIcon,
  description,
  error,
  fieldClassName,
  required,
  ...props
}: CheckboxProps) {
  const field = useFieldContextOptional();
  const variant: CheckboxVariant =
    variantProp ?? (error || field?.state === "destructive" ? "destructive" : "primary");
  const descriptionId = React.useId();
  const errorId = React.useId();
  const describedBy =
    [description && !error ? descriptionId : null, error ? errorId : null].filter(Boolean).join(" ") ||
    undefined;

  const box = (
    <BaseCheckbox.Root
      data-slot="checkbox"
      id={props.id ?? (label ? undefined : field?.id)}
      data-size={size}
      data-variant={variant}
      required={required}
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      onCheckedChange={(checked) => onCheckedChange?.(checked)}
      className={cn(
        "group/checkbox relative flex shrink-0 cursor-pointer items-center justify-center border border-border bg-background shadow-xs outline-none",
        "transition-[border-color,background-color,color,box-shadow] duration-200 ease-out motion-reduce:transition-none",
        "data-[unchecked]:not-data-[indeterminate]:hover:border-primary data-[unchecked]:not-data-[indeterminate]:hover:bg-primary/10",
        // Larger invisible hit area around the small box.
        "before:absolute before:-inset-1 before:rounded-[inherit] before:content-['']",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        boxSizes[size],
        onColors[variant],
        className,
      )}
      {...props}
    >
      <BaseCheckbox.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-[scale,opacity] duration-150 ease-out data-[starting-style]:scale-50 data-[starting-style]:opacity-0 motion-reduce:transition-none"
      >
        {props.indeterminate ? (
          <Minus aria-hidden="true" className={markSizes[size]} strokeWidth={3} />
        ) : (
          <Check aria-hidden="true" className={markSizes[size]} strokeWidth={3} />
        )}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );

  if (!label && !description && !error) return box;

  return (
    <div className={cn("flex flex-col gap-1", fieldClassName)}>
      <label className="inline-flex cursor-pointer items-start gap-2 has-[[data-disabled]]:cursor-not-allowed">
        <span className="flex min-h-5 items-center">{box}</span>
        <span className="flex flex-col gap-0.5">
          {label ? (
            <span className="text-sm leading-5 font-medium text-foreground">
              {label}
              {required ? (
                <span aria-hidden="true" className="ms-0.5 text-destructive">
                  *
                </span>
              ) : null}
              {labelIcon ? (
                <span className="ms-1 inline-flex align-middle text-muted-foreground">{labelIcon}</span>
              ) : null}
            </span>
          ) : null}
          {description && !error ? (
            <span id={descriptionId} className="text-sm leading-5 text-muted-foreground">
              {description}
            </span>
          ) : null}
        </span>
      </label>
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
}

Checkbox.displayName = "Checkbox";

export { Checkbox };
