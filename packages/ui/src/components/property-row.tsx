"use client";

import * as React from "react";

import { cn } from "../lib/utils";

/** DOM-safe props a PropertyRow hands to its control. Spread them on the focusable control. */
export interface PropertyRowControlProps {
  /** id the row's label points at. */
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

/** Extra wiring for group controls (segmented controls, radio cards). */
export interface PropertyRowMeta {
  /** id of the label element, for aria-labelledby. */
  labelId: string;
}

export interface PropertyRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 16px lucide icon in the leading column. Decorative. */
  icon?: React.ReactNode;
  /** Accessible name of the property. Hidden visually unless labelVisible. */
  label: React.ReactNode;
  /** Shows the label as a small muted caption above the control. */
  labelVisible?: boolean;
  /**
   * Control id the label points at. Defaults to a generated id passed to a
   * render-function child. Pass false for groups that use aria-labelledby.
   */
  controlId?: string | false;
  /** Helper text under the control. Hidden while an error shows. */
  description?: React.ReactNode;
  /** Error text under the control. Marks the row invalid for scrollToFirstError. */
  error?: React.ReactNode;
  /** "center" aligns the icon with a single 36px control; "start" with the first line. */
  align?: "center" | "start";
  /** Content after the control on the same line, such as a duration or a Switch. */
  trailing?: React.ReactNode;
  children: React.ReactNode | ((props: PropertyRowControlProps, meta: PropertyRowMeta) => React.ReactNode);
}

/**
 * Notion Calendar style property row: a muted icon on the left and the control
 * on the right. The label is visually hidden by default but still names the
 * control. Pass a function child to receive the id and aria wiring.
 *
 * @example <PropertyRow icon={<Globe />} label="Time zone">{(p) => <TimeZonePicker {...p} value={tz} onChange={setTz} />}</PropertyRow>
 */
export function PropertyRow({
  icon,
  label,
  labelVisible = false,
  controlId,
  description,
  error,
  align = "start",
  trailing,
  className,
  children,
  ...props
}: PropertyRowProps) {
  const autoId = React.useId().replace(/:/g, "");
  const id = controlId === false ? `${autoId}-control` : (controlId ?? `${autoId}-control`);
  const labelId = `${autoId}-label`;
  const descriptionId = `${autoId}-description`;
  const errorId = `${autoId}-error`;
  const hasError = error != null && error !== false && error !== "";
  const hasDescription = !hasError && description != null && description !== false && description !== "";
  const describedBy = hasError ? errorId : hasDescription ? descriptionId : undefined;

  const controlProps: PropertyRowControlProps = {
    id,
    "aria-describedby": describedBy,
    "aria-invalid": hasError ? true : undefined,
  };

  const LabelTag = controlId === false ? "span" : "label";

  return (
    <div
      data-slot="property-row"
      data-invalid={hasError ? "" : undefined}
      className={cn(
        "grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 py-1.5",
        align === "center" ? "items-center" : "items-start",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-5 items-center justify-center text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0",
          align === "start" && (labelVisible ? "mt-[2.125rem] sm:mt-[1.875rem]" : "mt-3 sm:mt-2"),
          hasError && "text-destructive",
        )}
      >
        {icon}
      </span>
      <div className="flex min-w-0 flex-col gap-1.5">
        <LabelTag
          id={labelId}
          htmlFor={LabelTag === "label" ? id : undefined}
          className={labelVisible ? "text-xs leading-4 font-medium text-muted-foreground" : "sr-only"}
        >
          {label}
        </LabelTag>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="min-w-0 flex-[1_1_15rem]">{typeof children === "function" ? children(controlProps, { labelId }) : children}</div>
          {trailing}
        </div>
        {hasError ? (
          <p id={errorId} role="alert" className="text-sm leading-5 text-destructive">
            {error}
          </p>
        ) : hasDescription ? (
          <p id={descriptionId} className="text-xs leading-4 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function scrollableAncestor(node: HTMLElement): HTMLElement | null {
  for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) return el;
  }
  return null;
}

/**
 * Scrolls the first invalid row or control inside a container into view and
 * focuses it. Call it after validation fails.
 *
 * @example if (!valid) scrollToFirstError(formRef.current)
 */
export function scrollToFirstError(container: HTMLElement | null | undefined): boolean {
  if (!container) return false;
  const target = container.querySelector<HTMLElement>('[data-invalid], [aria-invalid="true"]');
  if (!target) return false;
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
  // Center the field inside its own scroll area (Dialog.Body, a settings pane)
  // and scroll nothing else, so fixed dialog headers and footers stay put.
  const scroller = target.closest<HTMLElement>("[data-slot=dialog-body]") ?? scrollableAncestor(target);
  if (scroller) {
    const box = scroller.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const offset = rect.top - box.top + rect.height / 2 - scroller.clientHeight / 2;
    scroller.scrollTo({ top: scroller.scrollTop + offset, behavior });
  } else {
    target.scrollIntoView({ block: "center", behavior });
  }
  const focusable = target.matches("input, textarea, select, button, [tabindex]")
    ? target
    : target.querySelector<HTMLElement>('[aria-invalid="true"], input:not([type="hidden"]), textarea, select, button');
  focusable?.focus({ preventScroll: true });
  return true;
}
