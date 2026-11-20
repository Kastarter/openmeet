"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "../lib/utils";
import { fieldFocusClasses, fieldInvalidClasses, fieldSurfaceClasses } from "./input";

/**
 * Look of a button that opens a picker (date, time zone, ...). Matches Input:
 * card colored, 1px border, calm neutral focus ring, red only when aria-invalid.
 * 44px tall on phones, 36px from the sm breakpoint.
 */
export const pickerTriggerVariants = cva(
  [
    "group/picker inline-flex min-w-0 shrink-0 cursor-pointer items-center gap-2 rounded-xl text-start text-base whitespace-nowrap select-none sm:text-sm",
    fieldSurfaceClasses,
    fieldFocusClasses,
    fieldInvalidClasses,
    "disabled:cursor-not-allowed disabled:opacity-50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
    // Open state matches the focus ring so the field reads as active while its picker shows.
    "data-[popup-open]:border-foreground/30 data-[popup-open]:ring-[3px] data-[popup-open]:ring-foreground/[0.07] dark:data-[popup-open]:border-foreground/40 dark:data-[popup-open]:ring-foreground/10",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:text-muted-foreground",
  ].join(" "),
  {
    variants: {
      appearance: {
        default: "",
        ghost:
          "border-transparent bg-transparent shadow-none dark:bg-transparent not-disabled:hover:border-input not-disabled:hover:bg-card dark:not-disabled:hover:bg-white/4",
      },
      size: {
        sm: "h-10 px-2.5 sm:h-8",
        md: "h-11 px-3 sm:h-9",
      },
    },
    defaultVariants: { appearance: "default", size: "md" },
  },
);

export interface PickerTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof pickerTriggerVariants> {}

/**
 * Field styled button for opening pickers. Use it as a Popover trigger render.
 *
 * @example <Popover.Trigger render={<PickerTrigger aria-label="Date" />}>Fri, Nov 20</Popover.Trigger>
 */
export const PickerTrigger = React.forwardRef<HTMLButtonElement, PickerTriggerProps>(
  function PickerTrigger({ className, appearance, size, type = "button", ...props }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        data-slot="picker-trigger"
        className={cn(pickerTriggerVariants({ appearance, size }), className)}
        {...props}
      />
    );
  },
);

/** Panel look shared by picker popups: opaque, rounded, soft shadow, foreground text. */
export const pickerPopupClasses =
  "rounded-xl border border-border bg-dialog-raised p-0 text-sm text-foreground shadow-xl ring-0 dark:border-white/10 dark:ring-1 dark:ring-white/5";

/** Chevron at the end of picker and select triggers, so every trigger reads the same. */
export const pickerChevronClasses = "ms-auto size-4 shrink-0 text-muted-foreground/80";
