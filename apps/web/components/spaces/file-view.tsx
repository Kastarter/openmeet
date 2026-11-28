"use client";

import { Button, FileTypeIcon, FileViewerState, Tooltip, cn } from "@openmeet/ui";
import { FileWarning, LoaderCircle, MessageSquarePlus } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import type { PointAnchor } from "@/lib/spaces/anchors";
import { fileExtension, filePreviewMode } from "@/lib/spaces/shared";

import { spaceFileUrl } from "./api";
import { CommentPin, type CommentsController, threadNumbers } from "./comments";
import { PdfPageCanvas, usePdfDocument } from "./pdf";
import type { BodyProps } from "./space-focus";

const MAX_PAGES = 300;

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setWidth(element.clientWidth));
    observer.observe(element);
    setWidth(element.clientWidth);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

/** Pins for one page plus the click-to-pin surface. */
function PagePins({
  commentMode,
  comments,
  onPlaced,
  page,
}: {
  commentMode: boolean;
  comments: CommentsController;
  onPlaced: () => void;
  page: number;
}) {
  const numbers = threadNumbers(comments.threads);
  const place = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!commentMode) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const anchor: PointAnchor = {
      kind: "point",
      page,
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
    comments.setActiveThreadId(null);
    comments.setDraft({ anchor, label: `Page ${page}` });
    onPlaced();
  };
  const draft = comments.draft?.anchor.kind === "point" && comments.draft.anchor.page === page ? comments.draft.anchor : null;
  return (
    <div
      className={cn("absolute inset-0", commentMode && "cursor-crosshair")}
      data-testid={`space-page-${page}`}
      onClick={place}
    >
      {comments.visibleThreads.map((thread) =>
        thread.anchor.kind === "point" && thread.anchor.page === page ? (
          <div className="absolute" key={thread.id} style={{ left: `${thread.anchor.x * 100}%`, top: `${thread.anchor.y * 100}%` }}>
            <CommentPin
              active={comments.activeThreadId === thread.id}
              color={thread.comments[0]?.author.color}
              number={numbers.get(thread.id)}
              onClick={() => comments.setActiveThreadId(thread.id)}
              resolved={Boolean(thread.resolvedAt)}
            />
          </div>
        ) : null,
      )}
      {draft ? (
        <div className="absolute" style={{ left: `${draft.x * 100}%`, top: `${draft.y * 100}%` }}>
          <CommentPin color={comments.me.color} draft />
        </div>
      ) : null}
    </div>
  );
}

function CommentModeButton({
  active,
  headerSlot,
  onToggle,
}: {
  active: boolean;
  headerSlot: HTMLDivElement | null;
  onToggle: () => void;
}) {
  if (!headerSlot) return null;
  return createPortal(
    <Tooltip
      content={active ? "Click the file to place a comment" : "Add a comment (C)"}
      position="bottom"
      trigger={
        <Button
          appearance={active ? "soft" : "ghost"}
          aria-label="Add a comment"
          aria-pressed={active}
          className="size-11 sm:size-9"
          data-testid="space-comment-mode"
          iconOnly
          onClick={onToggle}
          size="icon-sm"
          variant={active ? "primary" : "secondary"}
        >
          <MessageSquarePlus className="size-4" />
        </Button>
      }
    />,
    headerSlot,
  );
}

function PdfPages({
  commentMode,
  comments,
  onPlaced,
  url,
}: {
  commentMode: boolean;
  comments: CommentsController;
  onPlaced: () => void;
  url: string;
}) {
  const { document, failed } = usePdfDocument(url);
  const { ref, width } = useWidth();
  const pageWidth = Math.max(240, Math.min(960, width - 48));
  const active = comments.threads.find((thread) => thread.id === comments.activeThreadId);
  const activePage = active?.anchor.kind === "point" ? active.anchor.page : null;
  useEffect(() => {
    if (!activePage || !ref.current) return;
    ref.current.querySelector(`[data-pdf-page="${activePage}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activePage, document, ref]);

  if (failed) {
    return <FileViewerState description="Download the file to open it." icon={<FileWarning />} title="Preview not available" />;
  }
  return (
    <div className="size-full overflow-auto bg-surface-2 dark:bg-black/30" data-canvas-scroll="" ref={ref}>
      {!document ? (
        <FileViewerState icon={<LoaderCircle className="animate-spin" />} title="Loading preview" />
      ) : (
        <div className="flex flex-col items-center gap-4 py-6">
          {Array.from({ length: Math.min(document.numPages, MAX_PAGES) }, (_, index) => (
            <PdfPageCanvas
              className="relative bg-white shadow-[0_1px_4px_var(--shadow-ink)]"
              document={document}
              key={index + 1}
              pageNumber={index + 1}
              width={pageWidth}
            >
              <PagePins commentMode={commentMode} comments={comments} onPlaced={onPlaced} page={index + 1} />
            </PdfPageCanvas>
          ))}
        </div>
      )}
    </div>
  );
}

function ImageView({ children, src, title }: { children: ReactNode; src: string; title: string }) {
  return (
    <div className="flex size-full items-center justify-center overflow-auto bg-surface-2 p-6 dark:bg-black/30" data-canvas-scroll="">
      <div className="relative inline-block max-h-full max-w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={title} className="block max-h-[calc(100dvh-12rem)] max-w-full rounded-md object-contain shadow-sm" draggable={false} src={src} />
        {children}
      </div>
    </div>
  );
}

/** View-only files: PDFs (and slides/legacy Office through a PDF conversion) and images, with pinned comments. */
export function FileView({ comments, headerSlot, item, setThreadLabeler, target }: BodyProps) {
  const [commentMode, setCommentMode] = useState(false);
  useEffect(() => {
    setThreadLabeler?.((thread) => (thread.anchor.kind === "point" ? `Page ${thread.anchor.page}` : undefined));
    return () => setThreadLabeler?.(null);
  }, [setThreadLabeler]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement | null;
      if (element && (element.isContentEditable || ["INPUT", "TEXTAREA"].includes(element.tagName))) return;
      if (event.key.toLowerCase() === "c" && !event.metaKey && !event.ctrlKey) setCommentMode((value) => !value);
      if (event.key === "Escape" && commentMode) {
        event.preventDefault();
        setCommentMode(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [commentMode]);

  const attachment = item.attachment;
  if (!attachment) {
    return <FileViewerState description="The meeting file was deleted." icon={<FileWarning />} title="File not available" />;
  }
  const mode = filePreviewMode(attachment.contentType, attachment.filename);
  const toggle = <CommentModeButton active={commentMode} headerSlot={headerSlot} onToggle={() => setCommentMode((value) => !value)} />;
  const placed = () => setCommentMode(false);
  if (mode === "pdf" || mode === "office") {
    return (
      <>
        {toggle}
        <PdfPages
          commentMode={commentMode}
          comments={comments}
          onPlaced={placed}
          url={spaceFileUrl(target, item.id, mode === "office" ? { format: "pdf" } : {})}
        />
      </>
    );
  }
  if (mode === "image") {
    return (
      <>
        {toggle}
        <ImageView src={spaceFileUrl(target, item.id)} title={item.title}>
          <PagePins commentMode={commentMode} comments={comments} onPlaced={placed} page={1} />
        </ImageView>
      </>
    );
  }
  return (
    <FileViewerState
      description="This file type has no preview. Download it to open it."
      icon={<FileTypeIcon extension={fileExtension(attachment.filename)} size="lg" variant="accent" />}
      title="No preview"
    />
  );
}
