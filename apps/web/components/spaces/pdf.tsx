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

/** Renders one PDF page at the given CSS width. `children` overlay the page (comment pins). */
export function PdfPageCanvas({
  children,
  className,
  document,
  pageNumber,
  width,
}: {
  children?: ReactNode;
  className?: string;
  document: PdfDocument;
  pageNumber: number;
  width: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [aspect, setAspect] = useState(1.414);

  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null;
    void document.getPage(pageNumber).then((page) => {
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      setAspect(base.height / base.width);
      const canvas = canvasRef.current;
      if (!canvas || width <= 0) return;
      const ratio = Math.min(2.5, window.devicePixelRatio || 1);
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
    });
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [document, pageNumber, width]);

  return (
    <div
      className={className ?? "relative bg-white"}
      data-pdf-page={pageNumber}
      dir="ltr"
      style={{ height: width * aspect, width }}
    >
      <canvas aria-label={`Page ${pageNumber}`} className="block size-full" ref={canvasRef} />
      {children}
    </div>
  );
}
