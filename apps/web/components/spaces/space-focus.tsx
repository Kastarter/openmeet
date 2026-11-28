"use client";

import { Button, FileTypeIcon, Skeleton, Tooltip, cn } from "@openmeet/ui";
import { Download, MessageSquare, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

import type { SpaceItemDto } from "@/lib/spaces/types";

import { spaceFileUrl, type SpaceApiTarget } from "./api";
import type { PresenceUser } from "./collab";
import { type CommentsController, CommentsPanel, useItemComments } from "./comments";
import { FileView } from "./file-view";
import { PresenceStack } from "./presence";
import { itemExtension, itemKindLabel } from "./space-card";

function EditorSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 px-6 py-10">
      <Skeleton className="h-8 w-1/2" />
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

export interface FocusProps {
  canEdit: boolean;
  commentsVersion: number;
  focusThreadId: string | null;
  item: SpaceItemDto;
  me: PresenceUser;
  meetingOrganizerId: string;
  onClose: () => void;
  onFocusThread: (threadId: string | null) => void;
  onRename: (title: string) => void;
  /** Our own comment writes; the server also signals everyone else. */
  onThreadsChanged?: () => void;
  /** Other people with this card open. */
  others: PresenceUser[];
  renameRequest: number;
  target: SpaceApiTarget;
}

function TitleField({
  canEdit,
  onRename,
  renameRequest,
  title,
}: {
  canEdit: boolean;
  onRename: (title: string) => void;
  /** Our own comment writes; the server also signals everyone else. */
  onThreadsChanged?: () => void;
  renameRequest: number;
  title: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
  const seenRequest = useRef(renameRequest);

  useEffect(() => {
    if (renameRequest !== seenRequest.current && canEdit) {
      seenRequest.current = renameRequest;
      setDraft(title);
      setEditing(true);
    }
  }, [canEdit, renameRequest, title]);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  if (!canEdit) {
    return <h2 className="min-w-0 truncate text-sm font-semibold text-foreground sm:text-base">{title}</h2>;
  }
  if (editing) {
    const commit = () => {
      setEditing(false);
      if (draft.trim() && draft.trim() !== title) onRename(draft.trim());
    };
    return (
      <input
        aria-label="Name"
        className="min-w-0 flex-1 rounded-md border border-input bg-background px-2 py-1 text-sm font-semibold text-foreground outline-none focus:border-ring sm:text-base"
        maxLength={255}
        onBlur={commit}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
          if (event.key === "Escape") {
            event.stopPropagation();
            setEditing(false);
            setDraft(title);
          }
        }}
        ref={inputRef}
        value={draft}
      />
    );
  }
  return (
    <button
      className="min-w-0 truncate rounded-md px-1 py-0.5 text-start text-sm font-semibold text-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring sm:text-base"
      onClick={() => {
        setDraft(title);
        setEditing(true);
      }}
      title="Rename"
      type="button"
    >
      {title}
    </button>
  );
}

/**
 * A card opened in place: nearly full screen with the canvas dimmed behind,
 * so people keep their sense of place. Esc or the close button goes back.
 */
export interface BodyProps extends FocusProps {
  comments: CommentsController;
  headerSlot: HTMLDivElement | null;
  /** Labels a thread in the panel ("Page 2", "B4", a quote). */
  setThreadLabeler?: (labeler: ((thread: import("@/lib/spaces/types").SpaceThreadDto) => string | undefined) | null) => void;
}

export function SpaceFocus(props: FocusProps) {
  const { canEdit, item, onClose, onRename, others, renameRequest, target } = props;
  const [headerSlot, setHeaderSlot] = useState<HTMLDivElement | null>(null);
  const comments = useItemComments({
    initialThreadId: props.focusThreadId,
    itemId: item.id,
    me: props.me,
    role: canEdit ? "edit" : "comment",
    target,
    version: props.commentsVersion,
  });
  const [commentsOpen, setCommentsOpen] = useState(
    () => Boolean(props.focusThreadId) || (typeof window !== "undefined" && window.innerWidth >= 1280),
  );
  const [labeler, setLabeler] = useState<{ fn: ((thread: import("@/lib/spaces/types").SpaceThreadDto) => string | undefined) | null }>({ fn: null });
  const setThreadLabeler = useCallback(
    (fn: ((thread: import("@/lib/spaces/types").SpaceThreadDto) => string | undefined) | null) => setLabeler({ fn }),
    [],
  );
  const draftSet = Boolean(comments.draft);
  const activeThreadId = comments.activeThreadId;
  useEffect(() => {
    if (draftSet || activeThreadId) setCommentsOpen(true);
  }, [activeThreadId, draftSet]);
  const { onFocusThread } = props;
  useEffect(() => {
    onFocusThread(activeThreadId);
  }, [activeThreadId, onFocusThread]);
  const openCount = comments.threads.filter((thread) => !thread.resolvedAt).length;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const element = event.target as HTMLElement | null;
      if (element?.closest("[role='dialog'], [role='menu'], [data-space-keep-escape]")) return;
      if (document.querySelector("[role='menu'], [role='alertdialog']")) return;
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
        role="dialog"
      >
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3 sm:px-4">
          <FileTypeIcon extension={itemExtension(item)} size="sm" variant="accent" />
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <TitleField canEdit={canEdit && item.kind !== "file"} onRename={onRename} renameRequest={renameRequest} title={item.title} />
            <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">{itemKindLabel(item)}</span>
          </div>
          {others.length ? <PresenceStack max={4} size="sm" users={others} /> : null}
          <div className="flex shrink-0 items-center gap-1" ref={setHeaderSlot} />
          <Tooltip
            content={commentsOpen ? "Hide comments" : "Comments"}
            position="bottom"
            trigger={
              <Button
                appearance={commentsOpen ? "soft" : "ghost"}
                aria-label={openCount ? `Comments (${openCount})` : "Comments"}
                aria-pressed={commentsOpen}
                className="h-11 min-w-11 gap-1 px-2 sm:h-9 sm:min-w-9"
                data-testid="space-comments-toggle"
                onClick={() => setCommentsOpen((value) => !value)}
                size="sm"
                variant={commentsOpen ? "primary" : "secondary"}
              >
                <MessageSquare className="size-4" />
                {openCount ? <span className="text-xs font-semibold tabular-nums">{openCount}</span> : null}
              </Button>
            }
          />
          {item.kind === "file" && item.attachment ? (
            <Tooltip
              content="Download"
              position="bottom"
              trigger={
                <Button
                  appearance="ghost"
                  aria-label="Download"
                  className="size-11 sm:size-9"
                  iconOnly
                  onClick={() => window.location.assign(spaceFileUrl(target, item.id, { download: "1" }))}
                  size="icon-sm"
                  variant="secondary"
                >
                  <Download className="size-4" />
                </Button>
              }
            />
          ) : null}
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
                <X className="size-4" />
              </Button>
            }
          />
        </header>
        <div className="relative flex min-h-0 flex-1">
          <div className="relative flex min-w-0 flex-1">
            {item.kind === "doc" && item.docName ? (
              <DocEditor {...props} comments={comments} docName={item.docName} headerSlot={headerSlot} setThreadLabeler={setThreadLabeler} />
            ) : item.kind === "sheet" && item.docName ? (
              <SheetEditor {...props} comments={comments} docName={item.docName} headerSlot={headerSlot} setThreadLabeler={setThreadLabeler} />
            ) : (
              <FileView {...props} comments={comments} headerSlot={headerSlot} setThreadLabeler={setThreadLabeler} />
            )}
          </div>
          {commentsOpen ? (
            <CommentsPanel
              controller={comments}
              labelFor={labeler.fn ?? undefined}
              onClose={() => {
                setCommentsOpen(false);
                comments.setDraft(null);
              }}
            />
          ) : null}
        </div>
      </section>
    </div>
  );
}
