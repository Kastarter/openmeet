"use client";

import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Check, X } from "lucide-react";

import { cn } from "../lib/utils";
import { FieldError, useFieldContextOptional } from "./field";

export type SwitchVariant = "primary" | "secondary" | "warning" | "info" | "success" | "destructive";
type SwitchSize = "sm" | "md" | "lg";

// Track width minus border, 1px side padding and thumb gives the travel distance.
const sizes: Record<SwitchSize, { track: string; thumb: string; travel: string; icon: string; text: string }> = {
  sm: {
    track: "h-[18px] w-8 px-px",
    thumb: "size-3.5",
    travel: "data-[checked]:translate-x-[14px] rtl:data-[checked]:-translate-x-[14px]",
    icon: "size-2",
    text: "text-[8px]",
  },
  md: {
    track: "h-[22px] w-10 px-px",
    thumb: "size-[18px]",
    travel: "data-[checked]:translate-x-[18px] rtl:data-[checked]:-translate-x-[18px]",
    icon: "size-2.5",
    text: "text-[9px]",
  },
  lg: {
    track: "h-[26px] w-12 px-px",
    thumb: "size-[22px]",
    travel: "data-[checked]:translate-x-[22px] rtl:data-[checked]:-translate-x-[22px]",
    icon: "size-3",
    text: "text-xs",
  },
};

const solidOn: Record<SwitchVariant, string> = {
  primary: "data-[checked]:bg-primary",
  secondary: "data-[checked]:bg-secondary",
  warning: "data-[checked]:bg-warning",
  info: "data-[checked]:bg-info",
  success: "data-[checked]:bg-success",
  destructive: "data-[checked]:bg-destructive",
};

const outlineOn: Record<SwitchVariant, string> = {
  primary: "data-[checked]:border-primary",
  secondary: "data-[checked]:border-secondary",
  warning: "data-[checked]:border-warning",
  info: "data-[checked]:border-info",
  success: "data-[checked]:border-success",
  destructive: "data-[checked]:border-destructive",
};

const outlineThumbOn: Record<SwitchVariant, string> = {
  primary: "group-data-[checked]/switch:bg-primary",
  secondary: "group-data-[checked]/switch:bg-secondary",
  warning: "group-data-[checked]/switch:bg-warning",
  info: "group-data-[checked]/switch:bg-info",
  success: "group-data-[checked]/switch:bg-success",
  destructive: "group-data-[checked]/switch:bg-destructive",
};

export interface SwitchProps
  extends Omit<BaseSwitch.Root.Props, "onCheckedChange" | "className" | "checked" | "defaultChecked"> {
  className?: string;
  size?: SwitchSize;
  /** Track color when on. */
  variant?: SwitchVariant;
  /** solid fills the track; outline draws a border and a colored thumb. */
  switchStyle?: "solid" | "outline";
  /** Shows a check or cross inside the thumb. */
  withIcon?: boolean;
  thumbIconOn?: React.ReactNode;
  thumbIconOff?: React.ReactNode;
  /** Prints on/off text inside the track. */
  showOnOff?: boolean;
  onLabel?: string;
  offLabel?: string;
  /** Text next to the switch. Clicking it toggles the switch. */
  label?: React.ReactNode;
  /** Smaller text under the label. */
  description?: React.ReactNode;
  labelPosition?: "left" | "right";
  /** Error text under the label. */
  error?: string;
  /** Class for the wrapper when a label is shown. */
  fieldClassName?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  /** Called with the new on/off value. */
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * On/off toggle. Use aria-label when there is no visible label. Works
 * controlled (checked + onCheckedChange) or uncontrolled (defaultChecked).
 */
function Switch({
  className,
  size = "md",
  variant = "primary",
  switchStyle = "solid",
  withIcon,
  thumbIconOn,
  thumbIconOff,
  showOnOff,
  onLabel = "ON",
  offLabel = "OFF",
  label,
  description,
  labelPosition = "right",
  error,
  fieldClassName,
  onCheckedChange,
  id,
  ...props
}: SwitchProps) {
  const field = useFieldContextOptional();
  const s = sizes[size];
  const solid = switchStyle === "solid";
  const showThumbIcon = Boolean(withIcon || thumbIconOn || thumbIconOff);
  const descriptionId = React.useId();
  const errorId = React.useId();
  const labelId = React.useId();
  const invalid = Boolean(error) || field?.state === "destructive";

  // Merge the caller's ids with ours. Applied after the prop spread so it is not overwritten.
  const describedBy =
    [props["aria-describedby"] as string | undefined, description ? descriptionId : null, error ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const control = (
    <BaseSwitch.Root
      data-slot="switch"
      data-size={size}
      data-variant={variant}
      data-style={switchStyle}
      id={id ?? (label ? undefined : field?.id)}
      onCheckedChange={(checked) => onCheckedChange?.(checked)}
      aria-invalid={invalid || undefined}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full border shadow-xs outline-none",
        "transition-[background-color,border-color,box-shadow,scale] duration-200 ease-out motion-reduce:transition-none",
        // Invisible hit area so the 18px track still meets 44px touch targets.
        "after:absolute after:-inset-x-3 after:-inset-y-[13px]",
        "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "not-data-[disabled]:active:scale-[0.97] motion-reduce:active:scale-100",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        s.track,
        solid
          ? cn("border-transparent data-[unchecked]:bg-input dark:data-[unchecked]:bg-input/80", solidOn[variant])
          : cn("border-input bg-transparent", outlineOn[variant]),
        className,
      )}
      {...props}
      // Name the switch by its label only. The description is read through aria-describedby,
      // so letting the wrapping <label> name it would read the description twice.
      aria-labelledby={
        props["aria-labelledby"] ?? (label && !props["aria-label"] ? labelId : undefined)
      }
      aria-describedby={describedBy}
    >
      {showOnOff ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute start-1.5 font-semibold opacity-0 transition-opacity duration-200 group-data-[checked]/switch:opacity-100 motion-reduce:transition-none",
              s.text,
              solid ? "text-primary-foreground" : "text-current",
            )}
          >
            {onLabel}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute end-1.5 font-semibold opacity-100 transition-opacity duration-200 group-data-[checked]/switch:opacity-0 motion-reduce:transition-none",
              s.text,
              solid ? "text-muted-foreground" : "text-current",
            )}
          >
            {offLabel}
          </span>
        </>
      ) : null}
      <BaseSwitch.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block rounded-full shadow-sm ring-0",
          "transition-[translate,scale,box-shadow,background-color] duration-200 ease-out motion-reduce:transition-none",
          "group-hover/switch:shadow-md group-active/switch:scale-95 motion-reduce:group-active/switch:scale-100",
          "data-[unchecked]:translate-x-0",
          s.thumb,
          s.travel,
          solid
            ? "bg-background dark:data-[unchecked]:bg-foreground dark:data-[checked]:bg-primary-foreground"
            : cn("bg-input dark:bg-foreground", outlineThumbOn[variant]),
          showThumbIcon && "flex items-center justify-center",
        )}
      >
        {showThumbIcon ? (
          <span
            aria-hidden="true"
            className={cn(
              "flex items-center justify-center [&_svg]:size-full",
              s.icon,
              solid
                ? "text-muted-foreground group-data-[checked]/switch:text-primary"
                : "text-background group-data-[checked]/switch:text-primary-foreground",
            )}
          >
            <span className="hidden group-data-[checked]/switch:contents">
              {thumbIconOn ?? <Check strokeWidth={3} />}
            </span>
            <span className="contents group-data-[checked]/switch:hidden">
              {thumbIconOff ?? <X strokeWidth={3} />}
            </span>
          </span>
        ) : null}
      </BaseSwitch.Thumb>
    </BaseSwitch.Root>
  );

  if (!label && !description && !error) return control;

  // An enclosing label makes the text toggle the switch without needing ids.
  return (
    <div className={cn("flex flex-col gap-1", fieldClassName)}>
      <label
        className={cn(
          "inline-flex min-h-11 cursor-pointer items-center gap-3 has-[[data-disabled]]:cursor-not-allowed",
          labelPosition === "left" && "flex-row-reverse justify-end",
        )}
      >
        {control}
        {label || description ? (
          <span className="flex flex-col gap-0.5">
            {label ? (
              <span id={labelId} className="text-sm leading-none font-medium text-foreground peer-data-[disabled]:opacity-70">
                {label}
              </span>
            ) : null}
            {description ? (
              <span id={descriptionId} className="text-sm text-muted-foreground">
                {description}
              </span>
            ) : null}
          </span>
        ) : null}
      </label>
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
}

Switch.displayName = "Switch";

export { Switch };
