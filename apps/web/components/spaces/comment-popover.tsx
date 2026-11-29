"use client";

import { Button } from "@openmeet/ui";
import { X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { cellAddress } from "@/lib/spaces/sheet-model";
import type { SpaceThreadDto } from "@/lib/spaces/types";

import { CommentComposer, type CommentsController, ThreadCard, threadNumbers } from "./comments";

const WIDTH = 320;
const GAP = 10;

/** The element a thread (or the new-comment draft) is pinned to inside a card. */
function findAnchor(root: HTMLElement, controller: CommentsController): Element | null {
  const draft = controller.draft;
  if (draft) {
    const marked = root.querySelector("[data-draft-anchor]");
    if (marked) return marked;
    if (draft.anchor.kind === "cell") return root.querySelector(`[data-cell="${cellAddress(draft.anchor.row, draft.anchor.col)}"]`);
    return null;
  }
  const id = controller.activeThreadId;
  return id ? root.querySelector(`[data-thread-id="${CSS.escape(id)}"]`) : null;
}

/**
 * A comment thread as a small popover next to its pin on the canvas
 * (FigJam-style), instead of a sidebar. It follows the pin while the canvas
 * pans, zooms or the card scrolls, and closes on Escape or a click elsewhere.
 */
export function CommentPopover({
  controller,
  labelFor,
  root,
}: {
  controller: CommentsController;
  labelFor?: (thread: SpaceThreadDto) => string | undefined;
  root: HTMLElement | null;
}) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  const thread = controller.threads.find((entry) => entry.id === controller.activeThreadId) ?? null;
  const open = Boolean(root && (controller.draft || thread));
  const { setActiveThreadId, setDraft } = controller;

  const controllerRef = useRef(controller);
  useLayoutEffect(() => {
    controllerRef.current = controller;
  });
  useLayoutEffect(() => {
    if (!open || !root) return;
    let frame = 0;
    const place = () => {
      frame = requestAnimationFrame(place);
      const anchor = findAnchor(root, controllerRef.current);
      const box = (anchor ?? root).getBoundingClientRect();
      const popover = popoverRef.current;
      const height = popover?.offsetHeight ?? 200;
      const fallback = !anchor;
      let left = fallback ? box.right - WIDTH - 8 : box.right + GAP;
      if (left + WIDTH > window.innerWidth - 8) left = Math.max(8, box.left - WIDTH - GAP);
      let top = fallback ? box.top + 44 : box.top - 8;
      top = Math.min(Math.max(8, top), window.innerHeight - height - 8);
      const next = { left: Math.round(left), top: Math.round(top) };
      setPosition((current) => (current && current.left === next.left && current.top === next.top ? current : next));
    };
    place();
    return () => cancelAnimationFrame(frame);
  }, [open, root]);

  // The card under the click takes focus after the composer's autoFocus ran,
  // so typing went nowhere. Focus the new comment box once things settle.
  const hasDraft = Boolean(controller.draft);
  const placed = position !== null;
  useEffect(() => {
    if (!hasDraft || !placed) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        const input = popoverRef.current?.querySelector<HTMLElement>(
          "textarea, [contenteditable='true'], input:not([type='hidden'])",
        );
        if (input && document.activeElement !== input) input.focus({ preventScroll: true });
      });
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [hasDraft, placed]);

  // A click anywhere else closes it; a click on another pin of this card switches.
  useEffect(() => {
    if (!open) return;
    const handler = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target || popoverRef.current?.contains(target)) return;
      if (target.closest("[role='listbox'], [role='menu'], [data-thread-id], [data-draft-anchor], [data-comment-keep]")) return;
      setDraft(null);
      setActiveThreadId(null);
    };
    const keys = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // A half-written comment needs a second Escape (the composer clears its mention list first).
      const field = (event.target as HTMLElement | null)?.closest("textarea");
      if (field && field.value.trim()) return;
      event.stopPropagation();
      setDraft(null);
      setActiveThreadId(null);
    };
    document.addEventListener("pointerdown", handler, true);
    window.addEventListener("keydown", keys, true);
    return () => {
      document.removeEventListener("pointerdown", handler, true);
      window.removeEventListener("keydown", keys, true);
    };
  }, [open, setActiveThreadId, setDraft]);

  if (!open) return null;
  const numbers = threadNumbers(controller.threads);
  return createPortal(
    <div
      aria-label={controller.draft ? "New comment" : "Comment thread"}
      className="fixed z-[240] rounded-2xl border border-border bg-dialog p-1 shadow-[0_4px_12px_var(--shadow-ink-soft),0_16px_40px_var(--shadow-ink)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 motion-safe:duration-100"
      data-space-keep-escape=""
      data-testid="space-comment-popover"
      ref={popoverRef}
      role="dialog"
      style={{ left: position?.left ?? -9999, top: position?.top ?? -9999, width: WIDTH }}
    >
      <div className="absolute end-2 top-2 z-10">
        <Button
          appearance="ghost"
          aria-label="Close"
          className="size-7"
          iconOnly
          onClick={() => {
            setDraft(null);
            setActiveThreadId(null);
          }}
          size="icon-xs"
          variant="secondary"
        >
          <X className="size-3.5" />
        </Button>
      </div>
      {controller.draft ? (
        <div className="p-2">
          <p className="mb-2 truncate pe-8 text-xs text-muted-foreground">New comment · {controller.draft.label}</p>
          <CommentComposer
            autoFocus
            onCancel={() => setDraft(null)}
            onSubmit={controller.startThread}
            placeholder="Add a comment. Type @ to mention someone"
            testId="space-new-comment-input"
          />
        </div>
      ) : thread ? (
        <div className="max-h-[min(70vh,520px)] overflow-y-auto [&>article]:border-0 [&>article]:pe-10 [&>article]:shadow-none [&>article]:ring-0">
          <ThreadCard
            active
            controller={controller}
            index={numbers.get(thread.id) ?? 0}
            label={labelFor?.(thread)}
            onActivate={() => undefined}
            thread={thread}
          />
        </div>
      ) : null}
    </div>,
    document.body,
  );
}
