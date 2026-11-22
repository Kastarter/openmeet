"use client";

import { Dialog as Base } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import * as React from "react";

import { cn } from "../lib/utils";
import { Button } from "./button";

/*
 * A full-height panel that slides in from the inline end, for quick views
 * (a profile, a record's details) that keep the page visible beside them.
 * Full width under 640px.
 */

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Heading shown in the panel header. */
  title: React.ReactNode;
  /** Extra controls next to the close button. */
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  /** Pinned under the scrolling body. */
  footer?: React.ReactNode;
  /** Width in px from 640px up. Defaults to 400. */
  width?: number;
  /** Where focus goes when the sheet closes. */
  finalFocus?: React.RefObject<HTMLElement | null>;
  className?: string;
}

export function Sheet({
  open,
  onOpenChange,
  title,
  headerActions,
  children,
  footer,
  width = 400,
  finalFocus,
  className,
}: SheetProps) {
  return (
    <Base.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Base.Portal>
        <Base.Backdrop
          data-slot="sheet-backdrop"
          className="fixed inset-0 z-50 bg-black/10 transition-opacity duration-200 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none dark:bg-black/35"
        />
        <Base.Popup
          data-slot="sheet"
          finalFocus={finalFocus}
          style={{ "--sheet-width": `${width}px` } as React.CSSProperties}
          className={cn(
            "fixed inset-y-0 end-0 z-50 flex w-full flex-col border-s border-border bg-dialog text-sm text-foreground shadow-(--shadow-dialog) outline-none sm:w-(--sheet-width) sm:max-w-[calc(100vw-2rem)]",
            "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
            "transition-transform duration-240 ease-[cubic-bezier(0.32,0.72,0,1)] data-starting-style:translate-x-full data-ending-style:translate-x-full data-ending-style:duration-180 motion-reduce:transition-none rtl:data-starting-style:-translate-x-full rtl:data-ending-style:-translate-x-full",
            className,
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border-subtle ps-5 pe-3">
            <Base.Title className="truncate text-base font-semibold">{title}</Base.Title>
            <div className="flex items-center gap-1">
              {headerActions}
              <Base.Close
                render={
                  <Button
                    appearance="ghost"
                    aria-label="Close"
                    className="relative text-muted-foreground hover:text-foreground after:absolute after:-inset-1.5 after:content-['']"
                    size="icon-sm"
                    variant="secondary"
                  />
                }
              >
                <XIcon aria-hidden="true" />
              </Base.Close>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
          {footer ? <div className="shrink-0 border-t border-border-subtle px-5 py-3">{footer}</div> : null}
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
Sheet.displayName = "Sheet";
