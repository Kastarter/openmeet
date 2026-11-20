"use client";

import { Collapsible } from "@base-ui/react/collapsible";
import { ChevronRight } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";

export interface DisclosureProps {
  /** Trigger text, such as "More options". */
  title: React.ReactNode;
  /** Muted text after the title, such as a summary of what is set ("Passcode on"). */
  summary?: React.ReactNode;
  /** Icon before the title. Defaults to a chevron that turns when open. */
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Forces the section open, for example while a field inside has an error or
   * a non-default value. The user can still close it once this turns false.
   */
  forceOpen?: boolean;
  /**
   * Keeps the content in the DOM while closed so native form fields inside still
   * submit. Defaults to true.
   */
  keepMounted?: boolean;
  className?: string;
  /** Class for the content wrapper inside the animated panel. */
  contentClassName?: string;
  children: React.ReactNode;
}

/**
 * Collapsible section for rarely used settings. Closed by default; animates
 * height and respects reduced motion. Content stays mounted so form values are kept.
 *
 * @example <Disclosure title="More options" forceOpen={Boolean(errors.passcode)}>...</Disclosure>
 */
export function Disclosure({
  title,
  summary,
  icon,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  forceOpen = false,
  keepMounted = true,
  className,
  contentClassName,
  children,
}: DisclosureProps) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen || forceOpen);
  const open = openProp ?? internalOpen;

  // Open once each time forceOpen turns on, then let the user close it.
  const wasForced = React.useRef(false);
  React.useEffect(() => {
    if (forceOpen && !wasForced.current) {
      if (openProp === undefined) setInternalOpen(true);
      else if (!openProp) onOpenChange?.(true);
    }
    wasForced.current = forceOpen;
  }, [forceOpen, openProp, onOpenChange]);

  return (
    <Collapsible.Root
      data-slot="disclosure"
      open={open}
      onOpenChange={(next) => {
        if (openProp === undefined) setInternalOpen(next);
        onOpenChange?.(next);
      }}
      className={cn("flex flex-col", className)}
    >
      <Collapsible.Trigger
        className={cn(
          // Same columns as PropertyRow: the chevron sits in the icon column, the title in the control column.
          "group/disclosure -mx-2 grid min-h-11 w-[calc(100%+1rem)] cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-x-3 rounded-lg px-2 text-start text-sm font-medium text-muted-foreground outline-none select-none sm:min-h-9",
          "transition-colors duration-150 hover:bg-foreground/4 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-foreground/10",
          "data-[panel-open]:text-foreground",
        )}
      >
        <span className="flex size-5 items-center justify-center [&_svg]:size-4">
          {icon ?? (
            <ChevronRight
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform duration-150 ease-out group-data-[panel-open]/disclosure:rotate-90 motion-reduce:transition-none rtl:-scale-x-100"
            />
          )}
        </span>
        <span className="flex min-w-0 items-center gap-1.5 ps-3">
          <span className="shrink-0">{title}</span>
          {summary ? (
            <span className="truncate font-normal text-muted-foreground">
              <span aria-hidden="true">· </span>
              {summary}
            </span>
          ) : null}
        </span>
      </Collapsible.Trigger>
      <Collapsible.Panel
        keepMounted={keepMounted}
        className={cn(
          "-mx-1 h-(--collapsible-panel-height) overflow-hidden px-1 transition-[height] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          "data-starting-style:h-0 data-ending-style:h-0 [&[hidden]:not([hidden='until-found'])]:hidden",
        )}
      >
        <div className={cn("flex flex-col gap-1 pt-1", contentClassName)}>{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
