"use client";

import { Button, FileTypeIcon, FileViewerState } from "@openmeet/ui";
import { FileWarning, LoaderCircle, MessageSquarePlus, Sparkles } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import type { PointAnchor, RegionAnchor } from "@/lib/spaces/anchors";
import { fileExtension, filePreviewMode } from "@/lib/spaces/shared";

import { spaceFileUrl } from "./api";
import type { BodyProps } from "./card-body";
import { CommentPin, type CommentsController, threadNumbers } from "./comments";
import { PdfPageCanvas, usePdfDocument } from "./pdf";
import { askAi } from "./suggestion-bar";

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

/** Pins and text highlights drawn over one page (or the image). */
function PageMarks({ comments, page }: { comments: CommentsController; page: number }) {
  const numbers = threadNumbers(comments.threads);
  const draft = comments.draft?.anchor;
  return (
    <div className="pointer-events-none absolute inset-0 z-[2]" data-testid={`space-page-${page}`}>
      {comments.visibleThreads.map((thread) => {
        const anchor = thread.anchor;
        if (anchor.kind === "region" && anchor.page === page) {
          return anchor.rects.map((rect, index) => (
            <button
              aria-label={index === 0 ? `Comment ${numbers.get(thread.id)} on “${anchor.quote}”` : undefined}
              className="space-pdf-highlight pointer-events-auto absolute cursor-pointer"
              data-active={comments.activeThreadId === thread.id ? "" : undefined}
              data-testid="space-pdf-highlight"
              data-thread-id={index === 0 ? thread.id : undefined}
              key={`${thread.id}-${index}`}
              onClick={(event) => {
                event.stopPropagation();
                comments.setActiveThreadId(thread.id);
              }}
              style={{ height: `${rect.h * 100}%`, left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%` }}
              tabIndex={index === 0 ? 0 : -1}
              type="button"
            />
          ));
        }
        if (anchor.kind === "point" && anchor.page === page) {
          return (
            <div className="pointer-events-auto absolute" key={thread.id} style={{ left: `${anchor.x * 100}%`, top: `${anchor.y * 100}%` }}>
              <CommentPin
                active={comments.activeThreadId === thread.id}
                color={thread.comments[0]?.author.color}
                number={numbers.get(thread.id)}
                onClick={() => comments.setActiveThreadId(thread.id)}
                resolved={Boolean(thread.resolvedAt)}
                threadId={thread.id}
              />
            </div>
          );
        }
        return null;
      })}
      {draft?.kind === "point" && draft.page === page ? (
        <div className="absolute" style={{ left: `${draft.x * 100}%`, top: `${draft.y * 100}%` }}>
          <CommentPin color={comments.me.color} draft />
        </div>
      ) : null}
      {draft?.kind === "region" && draft.page === page
        ? draft.rects.map((rect, index) => (
            <div
              className="space-pdf-highlight absolute"
              data-active=""
              data-draft-anchor={index === 0 ? "" : undefined}
              key={index}
              style={{ height: `${rect.h * 100}%`, left: `${rect.x * 100}%`, top: `${rect.y * 100}%`, width: `${rect.w * 100}%` }}
            />
          ))
        : null}
    </div>
  );
}

/** The selected text on one PDF page as page-fraction boxes. */
function readSelection(root: HTMLElement): { anchor: RegionAnchor; box: DOMRect } | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;
  const range = selection.getRangeAt(0);
  const start = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement;
  const pageElement = start?.closest<HTMLElement>("[data-pdf-page]");
  if (!pageElement || !root.contains(pageElement)) return null;
  const page = Number(pageElement.dataset.pdfPage);
  const pageBox = pageElement.getBoundingClientRect();
  const rects = [...range.getClientRects()]
    .filter((rect) => rect.width > 1 && rect.height > 1)
    .filter((rect) => rect.top >= pageBox.top - 2 && rect.bottom <= pageBox.bottom + 2)
    .slice(0, 40)
    .map((rect) => ({
      h: Math.min(1, rect.height / pageBox.height),
      w: Math.min(1, rect.width / pageBox.width),
      x: Math.min(1, Math.max(0, (rect.left - pageBox.left) / pageBox.width)),
      y: Math.min(1, Math.max(0, (rect.top - pageBox.top) / pageBox.height)),
    }));
  const quote = selection.toString().replace(/\s+/g, " ").trim().slice(0, 300);
  if (!rects.length || !quote) return null;
  return { anchor: { kind: "region", page, quote, rects }, box: range.getBoundingClientRect() };
}

function PdfPages({
  canAskAi,
  itemId,
  comments,
  entered,
  full,
  renderScale,
  root,
  url,
}: {
  canAskAi: boolean;
  itemId: string;
  comments: CommentsController;
  entered: boolean;
  full: boolean;
  renderScale: number;
  root: HTMLElement | null;
  url: string;
}) {
  const { document, failed } = usePdfDocument(url);
  const { ref, width } = useWidth();
  const pageWidth = full ? Math.max(240, Math.min(960, width - 48)) : Math.max(120, width - 16);
  const active = comments.threads.find((thread) => thread.id === comments.activeThreadId);
  const activePage = active && (active.anchor.kind === "point" || active.anchor.kind === "region") ? active.anchor.page : null;
  const [bubble, setBubble] = useState<{ anchor: RegionAnchor; left: number; top: number } | null>(null);

  useEffect(() => {
    if (!activePage || !ref.current) return;
    const page = ref.current.querySelector<HTMLElement>(`[data-pdf-page="${activePage}"]`);
    if (!page) return;
    // Scroll only this card's own scroller, never the canvas.
    const scroller = ref.current;
    const scale = scroller.offsetHeight ? scroller.getBoundingClientRect().height / scroller.offsetHeight : 1;
    const offset = (page.getBoundingClientRect().top - scroller.getBoundingClientRect().top) / scale;
    if (offset < 0 || offset > scroller.clientHeight - 40) scroller.scrollTo({ behavior: "smooth", top: scroller.scrollTop + offset - 24 });
  }, [activePage, document, ref]);

  // Selecting text offers "Comment" next to the selection.
  const checkSelection = useCallback(() => {
    const scroller = ref.current;
    if (!scroller || !root) return;
    const picked = readSelection(root);
    if (!picked) {
      setBubble(null);
      return;
    }
    const box = scroller.getBoundingClientRect();
    const scale = scroller.offsetWidth ? box.width / scroller.offsetWidth : 1;
    setBubble({
      anchor: picked.anchor,
      left: Math.max(8, Math.min(scroller.clientWidth - 110, (picked.box.right - box.left) / scale - 50)),
      top: (picked.box.bottom - box.top) / scale + scroller.scrollTop + 6,
    });
  }, [ref, root]);
  useEffect(() => {
    if (!entered && !full) setBubble(null);
  }, [entered, full]);

  if (failed) {
    return <FileViewerState description="Download the file to open it." icon={<FileWarning />} title="Preview not available" />;
  }
  return (
    <div
      className="relative size-full overflow-auto bg-surface-2 dark:bg-black/30"
      data-canvas-scroll=""
      onKeyUp={checkSelection}
      onPointerUp={() => requestAnimationFrame(checkSelection)}
      ref={ref}
    >
      {!document ? (
        <FileViewerState icon={<LoaderCircle className="animate-spin" />} title="Loading preview" />
      ) : (
        <div className={full ? "flex flex-col items-center gap-4 py-6" : "flex flex-col items-center gap-2 py-2"}>
          {Array.from({ length: Math.min(document.numPages, MAX_PAGES) }, (_, index) => (
            <PdfPageCanvas
              className="relative bg-white shadow-[0_1px_4px_var(--shadow-ink)]"
              document={document}
              key={index + 1}
              lazy={index > 0}
              pageNumber={index + 1}
              renderScale={renderScale}
              textLayer={entered || full}
              width={pageWidth}
            >
              <PageMarks comments={comments} page={index + 1} />
            </PdfPageCanvas>
          ))}
        </div>
      )}
      {bubble ? (
        <div className="absolute z-10" data-comment-keep="" style={{ left: bubble.left, top: bubble.top }}>
          <Button
            className="shadow-lg"
            data-testid="space-pdf-comment-bubble"
            onClick={() => {
              comments.setActiveThreadId(null);
              comments.setDraft({ anchor: bubble.anchor, label: `“${bubble.anchor.quote.slice(0, 60)}”` });
              window.getSelection()?.removeAllRanges();
              setBubble(null);
            }}
            onPointerDown={(event) => event.preventDefault()}
            size="sm"
            startIcon={<MessageSquarePlus className="size-4" />}
          >
            Comment
          </Button>
          {canAskAi ? (
            <Button
              appearance="outline"
              className="ms-1 bg-dialog shadow-lg"
              data-testid="space-pdf-ask-ai"
              onClick={() => {
                // The comment quote is clipped; the AI gets the whole selection.
                const quote = window.getSelection()?.toString().replace(/[ \t]+/g, " ").trim().slice(0, 8000) || bubble.anchor.quote;
                askAi(itemId, { kind: "text", label: `Page ${bubble.anchor.page} · text selected`, page: bubble.anchor.page, text: quote });
                setBubble(null);
              }}
              onPointerDown={(event) => event.preventDefault()}
              size="sm"
              startIcon={<Sparkles className="size-4" />}
              variant="secondary"
            >
              Ask AI
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function ImageView({ children, full, src, title }: { children: ReactNode; full: boolean; src: string; title: string }) {
  return (
    <div className="flex size-full items-center justify-center overflow-auto bg-surface-2 p-2 dark:bg-black/30" data-canvas-scroll="">
      <div className="relative inline-block max-h-full max-w-full" data-pdf-page="1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt={title}
          className={full ? "block max-h-[calc(100dvh-12rem)] max-w-full rounded-md object-contain shadow-sm" : "block max-h-full max-w-full object-contain"}
          draggable={false}
          src={src}
        />
        {children}
      </div>
    </div>
  );
}

/**
 * View-and-comment files: PDFs (and slides or legacy Office through a PDF
 * conversion) and images. On the canvas the pages scroll inside the card once
 * you enter it, text can be selected and highlighted for a comment, and the
 * comment tool drops a pin where you click.
 */
export function FileView({ canEdit, comments, entered, item, renderScale = 1, setThreadLabeler, target, variant }: BodyProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    setRoot(rootRef.current);
  }, []);
  useEffect(() => {
    setThreadLabeler?.((thread) =>
      thread.anchor.kind === "point"
        ? `Page ${thread.anchor.page}`
        : thread.anchor.kind === "region"
          ? `Page ${thread.anchor.page} · “${thread.anchor.quote.slice(0, 40)}”`
          : undefined,
    );
    return () => setThreadLabeler?.(null);
  }, [setThreadLabeler]);

  // The comment tool clicked this card: pin a comment on the page under the pointer.
  const placeRef = useRef<(clientX: number, clientY: number) => void>(() => undefined);
  useEffect(() => {
    placeRef.current = (clientX, clientY) => {
      const element = rootRef.current;
      if (!element) return;
      const page = document
        .elementsFromPoint(clientX, clientY)
        .find((candidate): candidate is HTMLElement => candidate instanceof HTMLElement && candidate.matches("[data-pdf-page]") && element.contains(candidate));
      if (!page) return;
      const box = page.getBoundingClientRect();
      const anchor: PointAnchor = {
        kind: "point",
        page: Number(page.dataset.pdfPage),
        x: Math.min(1, Math.max(0, (clientX - box.left) / box.width)),
        y: Math.min(1, Math.max(0, (clientY - box.top) / box.height)),
      };
      comments.setActiveThreadId(null);
      comments.setDraft({ anchor, label: `Page ${anchor.page}` });
    };
  });
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ clientX: number; clientY: number; itemId: string }>).detail;
      if (detail.itemId === item.id) placeRef.current(detail.clientX, detail.clientY);
    };
    window.addEventListener("space:comment-at", handler);
    return () => window.removeEventListener("space:comment-at", handler);
  }, [item.id]);

  const attachment = item.attachment;
  const full = variant === "full";
  let body: ReactNode;
  if (!attachment) {
    body = <FileViewerState description="The meeting file was deleted." icon={<FileWarning />} title="File not available" />;
  } else {
    const mode = filePreviewMode(attachment.contentType, attachment.filename);
    if (mode === "pdf" || mode === "office") {
      body = (
        <PdfPages
          canAskAi={canEdit}
          itemId={item.id}
          comments={comments}
          entered={entered}
          full={full}
          renderScale={renderScale}
          root={root}
          url={spaceFileUrl(target, item.id, mode === "office" ? { format: "pdf" } : {})}
        />
      );
    } else if (mode === "image") {
      body = (
        <ImageView full={full} src={spaceFileUrl(target, item.id)} title={item.title}>
          <PageMarks comments={comments} page={1} />
        </ImageView>
      );
    } else {
      body = (
        <FileViewerState
          description="This file type has no preview. Download it to open it."
          icon={<FileTypeIcon extension={fileExtension(attachment.filename)} size="lg" variant="accent" />}
          title="No preview"
        />
      );
    }
  }
  return (
    <div className="relative size-full" ref={rootRef}>
      {body}
    </div>
  );
}
