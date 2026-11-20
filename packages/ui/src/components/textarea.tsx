"use client";

import * as React from "react";

import { cn } from "../lib/utils";
import {
  FieldShell,
  needsFieldShell,
  splitFieldProps,
  type FieldShortcutProps,
} from "./field";
import {
  inputAppearanceClasses,
  inputStateClasses as inputStateMap,
  inputSurfaceClasses,
  type InputState,
} from "./input";

/** Visual state of the textarea. Same values as Input. */
export type TextareaState = InputState;

interface TextareaControlProps extends React.ComponentProps<"textarea"> {
  /** Validation look. */
  state?: TextareaState;
  /** Icon at the top of the inline start. */
  startIcon?: React.ReactNode;
  /** Icon at the top of the inline end. */
  endIcon?: React.ReactNode;
  /** Adds a visible ring around the border. */
  hasOutline?: boolean;
  /** "ghost" is borderless until hover or focus, for property rows. Defaults to "default". */
  appearance?: "default" | "ghost";
}

export interface TextareaProps extends Omit<TextareaControlProps, "required">, FieldShortcutProps {}

const iconSlot =
  "pointer-events-none absolute top-2.5 text-muted-foreground/70 transition-colors duration-200 ease-out motion-reduce:transition-none [&>svg]:size-5 group-focus-within/textarea:text-muted-foreground";

function TextareaControl({
  className,
  state = "default",
  startIcon,
  endIcon,
  hasOutline,
  appearance = "default",
  ...props
}: TextareaControlProps) {
  const textarea = (
    <textarea
      data-slot="textarea"
      data-state={state}
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-xl px-3.5 py-1.5 text-base md:text-sm",
        inputSurfaceClasses,
        "read-only:cursor-default read-only:bg-muted disabled:read-only:border-border disabled:read-only:opacity-100",
        inputStateMap[state],
        // Ghost fields grow with their text from one line and have no resize grip.
        appearance === "ghost" && cn(inputAppearanceClasses.ghost, "min-h-11 resize-none px-3 py-2.5 sm:min-h-9 sm:py-2"),
        hasOutline && "border-border ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring",
        startIcon != null && "ps-10",
        endIcon != null && "pe-10",
        className,
      )}
      {...props}
    />
  );

  if (startIcon == null && endIcon == null) return textarea;

  return (
    <div className="group/textarea relative w-full">
      {startIcon != null ? <span className={cn(iconSlot, "start-3")}>{startIcon}</span> : null}
      {textarea}
      {endIcon != null ? <span className={cn(iconSlot, "end-3")}>{endIcon}</span> : null}
    </div>
  );
}

/**
 * Multi-line text input. Grows with its content from a 64px minimum unless
 * rows or a height class is set. Pass label, description, or error to get a
 * labelled field.
 */
function Textarea(props: TextareaProps) {
  const [field, control] = splitFieldProps(props);
  if (!needsFieldShell(field)) {
    return <TextareaControl {...control} required={field.required} />;
  }
  return (
    <FieldShell field={field} disabled={control.disabled} state={control.state}>
      {(fieldProps) => <TextareaControl {...fieldProps} {...control} state={fieldProps.state} />}
    </FieldShell>
  );
}

Textarea.displayName = "Textarea";

export { Textarea };
