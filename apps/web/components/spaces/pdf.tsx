"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type PdfJs = typeof import("pdfjs-dist");
export type PdfDocument = Awaited<ReturnType<PdfJs["getDocument"]>["promise"]>;

let pdfjsPromise: Promise<PdfJs> | null = null;

/** pdf.js and its worker come from node_modules (no CDN), one worker per page. */
export function loadPdfJs() {
  pdfjsPromise ??= import("pdfjs-dist").then((pdfjs) => {
    if (!pdfjs.GlobalWorkerOptions.workerPort) {
      pdfjs.GlobalWorkerOptions.workerPort = new Worker(
        new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url),
        { type: "module" },
      );
    }
    return pdfjs;
  });
  return pdfjsPromise;
}

const documents = new Map<string, Promise<PdfDocument>>();

/** Loaded documents are shared between the card thumbnail and the open view. */
export function loadPdfDocument(url: string) {
  let promise = documents.get(url);
  if (!promise) {
    promise = loadPdfJs().then((pdfjs) => pdfjs.getDocument({ url, withCredentials: true }).promise);
    promise.catch(() => documents.delete(url));
    documents.set(url, promise);
  }
  return promise;
}

export function usePdfDocument(url: string | null) {
  const [state, setState] = useState<{ document: PdfDocument | null; failed: boolean; url: string | null }>({
    document: null,
    failed: false,
    url: null,
  });
  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    loadPdfDocument(url).then(
      (document) => {
        if (!cancelled) setState({ document, failed: false, url });
      },
      () => {
        if (!cancelled) setState({ document: null, failed: true, url });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [url]);
  return state.url === url ? state : { document: null, failed: false, url };
}

/**
 * Renders one PDF page at the given CSS width. `children` overlay the page
 * (comment pins). `textLayer` adds pdf.js's selectable text over the canvas;
 * `renderScale` sharpens the bitmap when the canvas is zoomed in. With `lazy`
 * the page draws only once it scrolls near its scroller's view, so a long PDF
 * does not paint (and hold) hundreds of canvases at once.
 */
export function PdfPageCanvas({
  aspectHint = 1.414,
  children,
  className,
  document,
  lazy = false,
  pageNumber,
  renderScale = 1,
  textLayer = false,
  width,
}: {
  /** Height / width to reserve before the page has loaded (the first page's). */
  aspectHint?: number;
  children?: ReactNode;
  className?: string;
  document: PdfDocument;
  lazy?: boolean;
  pageNumber: number;
  renderScale?: number;
  textLayer?: boolean;
  width: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState<number | null>(null);
  const [near, setNear] = useState(!lazy);

  useEffect(() => {
    if (near) return;
    const element = boxRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { root: element.closest("[data-canvas-scroll]"), rootMargin: "150% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null;
    let text: { cancel: () => void } | null = null;
    void Promise.all([document.getPage(pageNumber), textLayer ? loadPdfJs() : null]).then(([page, pdfjs]) => {
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      setAspect(base.height / base.width);
      const canvas = canvasRef.current;
      if (!canvas || width <= 0) return;
      const ratio = Math.min(4, (window.devicePixelRatio || 1) * Math.max(1, renderScale));
      const viewport = page.getViewport({ scale: width / base.width });
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      const context = canvas.getContext("2d");
      if (!context) return;
      task = page.render({
        canvas,
        canvasContext: context,
        transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined,
        viewport,
      });
      task.promise.catch(() => undefined);
      const container = textRef.current;
      if (pdfjs && container) {
        container.replaceChildren();
        container.style.setProperty("--total-scale-factor", String(viewport.scale));
        const layer = new pdfjs.TextLayer({ container, textContentSource: page.streamTextContent(), viewport });
        text = layer;
        layer.render().catch(() => undefined);
      }
    });
    return () => {
      cancelled = true;
      task?.cancel();
      text?.cancel();
    };
  }, [document, near, pageNumber, renderScale, textLayer, width]);

  return (
    <div
      className={className ?? "relative bg-white"}
      data-pdf-page={pageNumber}
      dir="ltr"
      ref={boxRef}
      style={{ height: width * (aspect ?? aspectHint), width }}
    >
      <canvas aria-label={`Page ${pageNumber}`} className="block size-full" ref={canvasRef} />
      {textLayer ? <div className="space-pdf-text" data-pdf-text="" ref={textRef} /> : null}
      {children}
    </div>
  );
}
