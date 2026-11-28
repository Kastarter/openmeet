"use client";

import { Skeleton } from "@openmeet/ui";
import dynamic from "next/dynamic";
import { memo, useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";

import type { SpaceItemDto, SpaceThreadDto } from "@/lib/spaces/types";

import type { SpaceApiTarget } from "./api";
import type { PresenceUser } from "./collab";
import { CommentPopover } from "./comment-popover";
import { type CommentsController, useItemComments } from "./comments";
import { FileView } from "./file-view";

function EditorSkeleton() {
  return (
    <div className="w-full space-y-3 p-5">
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  );
}

const DocEditor = dynamic(() => import("./doc-editor").then((module) => module.DocEditor), {
  loading: EditorSkeleton,
  ssr: false,
});
const SheetEditor = dynamic(() => import("./sheet-editor").then((module) => module.SheetEditor), {
  loading: EditorSkeleton,
  ssr: false,
});

type ThreadLabeler = ((thread: SpaceThreadDto) => string | undefined) | null;

/** What the doc, sheet and file views get, on a card or full screen. */
export interface BodyProps {
  canEdit: boolean;
  comments: CommentsController;
  /** Inside the card: its content takes the pointer and keyboard. */
  entered: boolean;
  /** Full screen only: a slot in the header for extra buttons. */
  headerSlot?: HTMLDivElement | null;
  item: SpaceItemDto;
  me: PresenceUser;
  /** Canvas zoom, rounded, so PDFs render sharp when zoomed in. */
  renderScale?: number;
  /** Labels a thread ("Page 2", "B4", a quote). */
  setThreadLabeler?: (labeler: ThreadLabeler) => void;
  target: SpaceApiTarget;
  variant: "card" | "full";
}

export interface CardBodyProps {
  canEdit: boolean;
  commentsVersion: number;
  entered: boolean;
  headerSlot?: HTMLDivElement | null;
  /** Open this thread first (a link to a comment). */
  initialThreadId?: string | null;
  item: SpaceItemDto;
  me: PresenceUser;
  /** Escape inside the card: back to the canvas. */
  onExit?: () => void;
  renderScale?: number;
  target: SpaceApiTarget;
  variant: "card" | "full";
}

/**
 * The live content of a card: the doc or sheet editor, or the file's pages,
 * with its comments as popovers next to their pins.
 */
export const CardBody = memo(function CardBody({
  canEdit,
  commentsVersion,
  entered,
  headerSlot,
  initialThreadId = null,
  item,
  me,
  onExit,
  renderScale = 1,
  target,
  variant,
}: CardBodyProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    setRoot(rootRef.current);
  }, []);
  const comments = useItemComments({
    initialThreadId,
    itemId: item.id,
    me,
    role: canEdit ? "edit" : "comment",
    target,
    version: commentsVersion,
  });
  const [labeler, setLabeler] = useState<{ fn: ThreadLabeler }>({ fn: null });
  const setThreadLabeler = useCallback((fn: ThreadLabeler) => setLabeler({ fn }), []);

  // One comment popover at a time across the canvas.
  const { activeThreadId, draft, setActiveThreadId, setDraft } = comments;
  const commentOpen = Boolean(activeThreadId || draft);
  useEffect(() => {
    if (!commentOpen) return;
    window.dispatchEvent(new CustomEvent("space:comment-focus", { detail: { itemId: item.id } }));
  }, [activeThreadId, commentOpen, draft, item.id]);
  useEffect(() => {
    const handler = (event: Event) => {
      if ((event as CustomEvent<{ itemId: string }>).detail.itemId === item.id) return;
      setDraft(null);
      setActiveThreadId(null);
    };
    window.addEventListener("space:comment-focus", handler);
    return () => window.removeEventListener("space:comment-focus", handler);
  }, [item.id, setActiveThreadId, setDraft]);

  // A link to a comment (?item=&thread=) opens that thread here.
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ itemId: string; threadId: string }>).detail;
      if (detail.itemId === item.id) setActiveThreadId(detail.threadId);
    };
    window.addEventListener("space:open-thread", handler);
    return () => window.removeEventListener("space:open-thread", handler);
  }, [item.id, setActiveThreadId]);

  // A click on the card from the canvas (not entered) opens the comment under it.
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ clientX: number; clientY: number; itemId: string }>).detail;
      if (detail.itemId !== item.id || !rootRef.current) return;
      const hit = document
        .elementsFromPoint(detail.clientX, detail.clientY)
        .find((element): element is HTMLElement => element instanceof HTMLElement && Boolean(element.dataset.threadId) && rootRef.current!.contains(element));
      if (hit?.dataset.threadId) setActiveThreadId(hit.dataset.threadId);
    };
    window.addEventListener("space:activate-at", handler);
    return () => window.removeEventListener("space:activate-at", handler);
  }, [item.id, setActiveThreadId]);

  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key !== "Escape" || !entered) return;
    // ProseMirror prevents the default of every Escape, so in a doc that
    // flag means nothing; elsewhere it means a field already used the key.
    const inDoc = Boolean((event.target as HTMLElement).closest(".ProseMirror"));
    if (event.defaultPrevented && !inDoc) return;
    if ((event.target as HTMLElement).closest("[role='menu'], [role='listbox']")) return;
    event.preventDefault();
    // Leave the editor now, not after the next render: the very next key
    // belongs to the canvas, never to the doc or sheet just left.
    const active = document.activeElement;
    if (active instanceof HTMLElement && rootRef.current?.contains(active)) active.blur();
    onExit?.();
  };

  const props: BodyProps = {
    canEdit,
    comments,
    entered,
    headerSlot,
    item,
    me,
    renderScale,
    setThreadLabeler,
    target,
    variant,
  };
  return (
    <div className="relative flex size-full min-w-0 flex-col" data-testid="space-card-body" onKeyDown={onKeyDown} ref={rootRef}>
      {item.kind === "doc" && item.docName ? (
        <DocEditor {...props} docName={item.docName} />
      ) : item.kind === "sheet" && item.docName ? (
        <SheetEditor {...props} docName={item.docName} />
      ) : (
        <FileView {...props} />
      )}
      <CommentPopover controller={comments} labelFor={labeler.fn ?? undefined} root={root} />
    </div>
  );
});
