"use client";

import { FileTypeIcon, FileViewerState } from "@openmeet/ui";
import { FileWarning, LoaderCircle } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";

import { fileExtension, filePreviewMode } from "@/lib/spaces/shared";

import { spaceFileUrl } from "./api";
import { PdfPageCanvas, usePdfDocument } from "./pdf";
import type { FocusProps } from "./space-focus";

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

function PdfPages({ url }: { url: string }) {
  const { document, failed } = usePdfDocument(url);
  const { ref, width } = useWidth();
  const pageWidth = Math.max(240, Math.min(960, width - 48));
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
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** View-only files: PDFs (and slides/legacy Office through a PDF conversion) and images. */
export function FileView({ item, target }: FocusProps & { headerSlot: HTMLDivElement | null }) {
  const attachment = item.attachment;
  if (!attachment) {
    return <FileViewerState description="The meeting file was deleted." icon={<FileWarning />} title="File not available" />;
  }
  const mode = filePreviewMode(attachment.contentType, attachment.filename);
  if (mode === "pdf") return <PdfPages url={spaceFileUrl(target, item.id)} />;
  if (mode === "office") return <PdfPages url={spaceFileUrl(target, item.id, { format: "pdf" })} />;
  if (mode === "image") {
    return (
      <div className="flex size-full items-center justify-center overflow-auto bg-surface-2 p-6 dark:bg-black/30" data-canvas-scroll="">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt={item.title} className="max-h-full max-w-full rounded-md object-contain shadow-sm" src={spaceFileUrl(target, item.id)} />
      </div>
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
