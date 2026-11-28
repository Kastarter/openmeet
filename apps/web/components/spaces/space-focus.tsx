"use client";

import { Button, FileTypeIcon, Tooltip, cn } from "@openmeet/ui";
import { Minimize2 } from "lucide-react";
import { useEffect, useState } from "react";

import type { SpaceItemDto } from "@/lib/spaces/types";

import type { SpaceApiTarget } from "./api";
import { CardBody } from "./card-body";
import type { PresenceUser } from "./collab";
import { PresenceStack } from "./presence";
import { itemExtension, itemKindLabel } from "./space-card";

export interface FocusProps {
  canEdit: boolean;
  commentsVersion: number;
  focusThreadId: string | null;
  item: SpaceItemDto;
  me: PresenceUser;
  onClose: () => void;
  /** Other people with this card open. */
  others: PresenceUser[];
  target: SpaceApiTarget;
}

/**
 * "Open full screen" from a card's menu: the same live content as on the
 * canvas, given the whole window. Comments stay popovers next to their pins.
 * Escape or the button goes back to the canvas.
 */
export function SpaceFocus({ canEdit, commentsVersion, focusThreadId, item, me, onClose, others, target }: FocusProps) {
  const [headerSlot, setHeaderSlot] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const element = event.target as HTMLElement | null;
      if (element?.closest("[role='dialog'], [role='menu'], [data-space-keep-escape], textarea, input")) return;
      if (document.querySelector("[role='menu'], [role='alertdialog'], [data-testid='space-comment-popover']")) return;
      onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-40 flex" data-testid="space-focus">
      <button
        aria-label="Back to canvas"
        className="absolute inset-0 cursor-default bg-background/55 backdrop-blur-[2px] motion-safe:animate-in motion-safe:fade-in-0"
        onClick={onClose}
        tabIndex={-1}
        type="button"
      />
      <section
        aria-label={item.title}
        className={cn(
          "relative m-0 flex min-w-0 flex-1 flex-col overflow-hidden border-border bg-dialog shadow-2xl sm:m-3 sm:rounded-2xl sm:border lg:m-5",
          "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-[0.98] motion-safe:duration-150",
        )}
      >
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3 sm:px-4">
          <FileTypeIcon extension={itemExtension(item)} size="sm" variant="accent" />
          <h2 className="min-w-0 truncate text-sm font-semibold text-foreground">{item.title}</h2>
          <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">{itemKindLabel(item)}</span>
          <span className="flex-1" />
          {others.length ? <PresenceStack max={4} size="sm" users={others} /> : null}
          <div className="flex shrink-0 items-center gap-1" ref={setHeaderSlot} />
          <Tooltip
            content="Back to canvas (Esc)"
            position="bottom"
            trigger={
              <Button
                appearance="ghost"
                aria-label="Back to canvas"
                className="size-11 sm:size-9"
                data-testid="space-focus-close"
                iconOnly
                onClick={onClose}
                size="icon-sm"
                variant="secondary"
              >
                <Minimize2 className="size-4" />
              </Button>
            }
          />
        </header>
        <div className="relative flex min-h-0 flex-1">
          <CardBody
            canEdit={canEdit}
            commentsVersion={commentsVersion}
            entered
            headerSlot={headerSlot}
            initialThreadId={focusThreadId}
            item={item}
            me={me}
            target={target}
            variant="full"
          />
        </div>
      </section>
    </div>
  );
}
