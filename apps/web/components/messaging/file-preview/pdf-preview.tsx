"use client";

import { FileViewerState } from "@openmeet/ui";
import { FileWarning, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type { PreviewCopy } from "./preview-copy";

type PdfJs = typeof import("pdfjs-dist");
type PdfDocument = Awaited<ReturnType<PdfJs["getDocument"]>["promise"]>;

let pdfjsPromise: Promise<PdfJs> | null = null;

/**
 * pdf.js and its worker are bundled from node_modules, never fetched from a
 * CDN. The worker is created once per page.
 */
function loadPdfJs() {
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

const MAX_PAGES = 200;

function PdfPage({
  document,
  pageNumber,
  scale,
}: {
  document: PdfDocument;
  pageNumber: number;
  scale: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(pageNumber <= 2);
  const [size, setSize] = useState<{ height: number; width: number } | null>(null);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder || visible) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setVisible(true);
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(holder);
    return () => observer.disconnect();
  }, [visible]);

  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null;
    void document.getPage(pageNumber).then((page) => {
      if (cancelled) return;
      const viewport = page.getViewport({ scale });
      setSize({ height: viewport.height, width: viewport.width });
      const canvas = canvasRef.current;
      if (!visible || !canvas) return;
      const ratio = window.devicePixelRatio || 1;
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
  }, [document, pageNumber, scale, visible]);

  return (
    <div
      className="mx-auto bg-white shadow-[0_1px_4px_var(--shadow-ink)]"
      data-pdf-page={pageNumber}
      // pdf.js positions its text layer for left-to-right; under an RTL viewer
      // the selectable text drifts off the rendered glyphs.
      dir="ltr"
      ref={holderRef}
      style={size ? { height: size.height, width: size.width } : { aspectRatio: "1 / 1.414", width: "min(100%, 800px)" }}
    >
      <canvas
        aria-label={`Page ${pageNumber}`}
        className="block"
        ref={canvasRef}
        style={size ? { height: size.height, width: size.width } : undefined}
      />
    </div>
  );
}

export function PdfPreview({
  copy,
  fallback,
  onPageChange,
  url,
  zoom,
}: {
  copy: PreviewCopy;
  fallback: React.ReactNode;
  /** Current page (the one at the top of the view) and the page count. */
  onPageChange?: (page: number, total: number) => void;
  url: string;
  zoom: number;
}) {
  const [state, setState] = useState<
    | { status: "loading" }
    | { status: "error" }
    | { document: PdfDocument; status: "ready"; width: number }
  >({ status: "loading" });
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let task: ReturnType<PdfJs["getDocument"]> | null = null;
    void (async () => {
      try {
        const pdfjs = await loadPdfJs();
        if (cancelled) return;
        task = pdfjs.getDocument({ url, withCredentials: true });
        const document = await task.promise;
        const first = await document.getPage(1);
        const width = first.getViewport({ scale: 1 }).width;
        if (!cancelled) setState({ document, status: "ready", width });
      } catch {
        if (!cancelled) setState({ status: "error" });
      }
    })();
    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [url]);

  const total = state.status === "ready" ? Math.min(state.document.numPages, MAX_PAGES) : 0;
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !total) return;
    const observer = new ResizeObserver(([entry]) => setAvailableWidth(entry.contentRect.width));
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [total]);

  const onPageChangeRef = useRef(onPageChange);
  useEffect(() => {
    onPageChangeRef.current = onPageChange;
  });
  useEffect(() => {
    if (!total) return;
    const scroller = scrollerRef.current;
    const report = () => {
      if (!scroller) return;
      const pages = scroller.querySelectorAll<HTMLElement>("[data-pdf-page]");
      const top = scroller.scrollTop + scroller.clientHeight / 2;
      let current = 1;
      pages.forEach((page, index) => {
        if (page.offsetTop <= top) current = index + 1;
      });
      onPageChangeRef.current?.(current, total);
    };
    report();
    scroller?.addEventListener("scroll", report, { passive: true });
    return () => scroller?.removeEventListener("scroll", report);
  }, [total]);

  if (state.status === "loading") {
    return (
      <FileViewerState
        icon={<LoaderCircle className="animate-spin" />}
        title={copy.loadingPreview}
      />
    );
  }
  if (state.status === "error") {
    return (
      <FileViewerState
        action={fallback}
        description={copy.previewFailedDetail}
        icon={<FileWarning />}
        title={copy.previewFailed}
      />
    );
  }
  const available = availableWidth ?? state.width;
  const fit = Math.min(1.5, Math.max(0.3, available / state.width));
  const scale = fit * zoom;
  return (
    <div className="relative h-full overflow-auto px-4 py-4" ref={scrollerRef}>
      <div className="flex flex-col gap-4">
        {Array.from({ length: total }, (_, index) => (
          <PdfPage document={state.document} key={index + 1} pageNumber={index + 1} scale={scale} />
        ))}
      </div>
    </div>
  );
}
