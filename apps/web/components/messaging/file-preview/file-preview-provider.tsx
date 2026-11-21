"use client";

/* eslint-disable @next/next/no-img-element -- Authenticated proxy images cannot go through the Next.js image optimizer. */

import {
  Button,
  FileTypeIcon,
  FileViewer,
  FileViewerIconButton,
  FileViewerState,
} from "@openmeet/ui";
import { Download, FileQuestion, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  messagingCodeLanguage,
  messagingFileExtension,
  messagingFilePreviewUrl,
  messagingPreviewConversion,
  messagingPreviewKind,
  type MessagingPreviewKind,
} from "@/lib/messaging/file-preview-kind";
import { formatMessagingFileSize } from "@/lib/messaging/files";

import { PREVIEW_COPY_AR, PREVIEW_COPY_EN, type PreviewCopy } from "./preview-copy";
import { TablePreview } from "./table-preview";

const PdfPreview = dynamic(() => import("./pdf-preview").then((module) => module.PdfPreview), {
  ssr: false,
});
const TextPreview = dynamic(() => import("./text-preview").then((module) => module.TextPreview), {
  ssr: false,
});

export interface PreviewFile {
  name: string;
  size: number | null;
  /** Smaller image for inline display, when the server made one. */
  thumbnailUrl?: string;
  type: string | null;
  /** Authenticated portal proxy URL. */
  url: string;
}

interface FilePreviewContextValue {
  copy: PreviewCopy;
  /**
   * Opens one file. Arrow keys move through the provider's gallery (every file
   * in the conversation) when it holds this file, else through `siblings`.
   */
  openFile: (file: PreviewFile, siblings?: PreviewFile[]) => void;
  openPreview: (files: PreviewFile[], index: number) => void;
}

const FilePreviewContext = createContext<FilePreviewContextValue | null>(null);

/** Opens the in-app viewer. Outside a provider it falls back to a new tab. */
export function useFilePreview(): FilePreviewContextValue {
  const context = useContext(FilePreviewContext);
  return (
    context ?? {
      copy: PREVIEW_COPY_EN,
      openFile: (file) => window.open(file.url, "_blank", "noopener,noreferrer"),
      openPreview: (files, index) => {
        const file = files[index];
        if (file) window.open(file.url, "_blank", "noopener,noreferrer");
      },
    }
  );
}

const ZOOM_STEPS = [0.5, 0.75, 1, 1.5, 2, 3];

function zoomable(kind: MessagingPreviewKind) {
  return kind === "image" || kind === "pdf" || kind === "office";
}

function PreviewBody({
  copy,
  file,
  fallback,
  kind,
  zoom,
}: {
  copy: PreviewCopy;
  fallback: ReactNode;
  file: PreviewFile;
  kind: MessagingPreviewKind;
  zoom: number;
}) {
  const conversion = messagingPreviewConversion(kind);
  switch (kind) {
    case "image":
      return (
        <div className="flex h-full items-center justify-center overflow-auto p-4">
          <img
            alt={file.name}
            className="max-w-none object-contain"
            src={file.url}
            style={
              zoom === 1
                ? { maxHeight: "100%", maxWidth: "100%" }
                : { maxHeight: `${zoom * 100}%`, maxWidth: `${zoom * 100}%` }
            }
          />
        </div>
      );
    case "video":
      return (
        <div className="flex h-full items-center justify-center bg-black p-2 sm:p-4">
          <video aria-label={file.name} className="max-h-full max-w-full" controls preload="metadata" src={file.url} />
        </div>
      );
    case "audio":
      return (
        <FileViewerState
          action={<audio aria-label={file.name} className="w-[min(480px,90vw)]" controls preload="metadata" src={file.url} />}
          icon={<FileTypeIcon extension={messagingFileExtension(file.name) || undefined} fileType="audio" size="lg" />}
          title={file.name}
        />
      );
    case "pdf":
      return <PdfPreview copy={copy} fallback={fallback} url={file.url} zoom={zoom} />;
    case "office":
      return (
        <PdfPreview
          copy={copy}
          fallback={fallback}
          url={messagingFilePreviewUrl(file.url, conversion ?? "pdf")}
          zoom={zoom}
        />
      );
    case "csv":
      return <TablePreview copy={copy} fallback={fallback} url={file.url} />;
    case "spreadsheet":
      return <TablePreview copy={copy} fallback={fallback} url={messagingFilePreviewUrl(file.url, "csv")} />;
    case "markdown":
    case "json":
    case "text":
    case "code":
      return (
        <TextPreview
          copy={copy}
          fallback={fallback}
          language={kind === "code" ? messagingCodeLanguage(file.name) : null}
          mode={kind}
          url={file.url}
        />
      );
    default:
      return (
        <FileViewerState
          action={fallback}
          description={copy.noPreviewDetail}
          icon={<FileQuestion />}
          title={copy.noPreview}
        />
      );
  }
}

export function FilePreviewProvider({
  children,
  gallery,
  isArabic = false,
}: {
  children: ReactNode;
  gallery?: readonly PreviewFile[];
  isArabic?: boolean;
}) {
  const copy = isArabic ? PREVIEW_COPY_AR : PREVIEW_COPY_EN;
  const [state, setState] = useState<{ files: PreviewFile[]; index: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(2);

  const openPreview = useCallback((files: PreviewFile[], index: number) => {
    if (!files[index]) return;
    setState({ files, index });
    setZoomIndex(2);
    setOpen(true);
  }, []);

  const openFile = useCallback(
    (file: PreviewFile, siblings: PreviewFile[] = [file]) => {
      const galleryIndex = gallery?.findIndex((entry) => entry.url === file.url) ?? -1;
      if (gallery && galleryIndex >= 0) {
        openPreview([...gallery], galleryIndex);
        return;
      }
      const index = siblings.findIndex((entry) => entry.url === file.url);
      openPreview(index >= 0 ? siblings : [file], Math.max(0, index));
    },
    [gallery, openPreview],
  );
  const value = useMemo(() => ({ copy, openFile, openPreview }), [copy, openFile, openPreview]);
  const file = state?.files[state.index] ?? null;
  const kind = file ? messagingPreviewKind(file.type, file.name) : "none";
  const count = state?.files.length ?? 0;
  const step = (delta: number) => {
    setState((current) =>
      current
        ? { ...current, index: (current.index + delta + current.files.length) % current.files.length }
        : current,
    );
    setZoomIndex(2);
  };

  const downloadButton = file ? (
    <Button
      nativeButton={false}
      render={<a download={file.name} href={file.url} />}
      size="sm"
      startIcon={<Download className="size-4" />}
      variant="secondary"
      appearance="outline"
    >
      {copy.download}
    </Button>
  ) : null;

  const description = file
    ? [
        formatMessagingFileSize(file.size),
        messagingFileExtension(file.name).toUpperCase() || null,
        count > 1 ? `${(state?.index ?? 0) + 1} ${copy.of} ${count}` : null,
      ]
        .filter(Boolean)
        .join(" · ")
    : undefined;

  return (
    <FilePreviewContext.Provider value={value}>
      {children}
      {file ? (
        <FileViewer
          actions={
            <>
              {zoomable(kind) ? (
                <div className="hidden items-center sm:flex">
                  <FileViewerIconButton
                    disabled={zoomIndex === 0}
                    label={copy.zoomOut}
                    onClick={() => setZoomIndex((current) => Math.max(0, current - 1))}
                  >
                    <ZoomOut aria-hidden="true" />
                  </FileViewerIconButton>
                  <FileViewerIconButton
                    disabled={zoomIndex === 2}
                    label={copy.zoomReset}
                    onClick={() => setZoomIndex(2)}
                  >
                    <Maximize2 aria-hidden="true" />
                  </FileViewerIconButton>
                  <FileViewerIconButton
                    disabled={zoomIndex === ZOOM_STEPS.length - 1}
                    label={copy.zoomIn}
                    onClick={() => setZoomIndex((current) => Math.min(ZOOM_STEPS.length - 1, current + 1))}
                  >
                    <ZoomIn aria-hidden="true" />
                  </FileViewerIconButton>
                </div>
              ) : null}
              <span className="hidden sm:inline-flex">{downloadButton}</span>
              <a
                aria-label={copy.download}
                className="inline-flex size-11 items-center justify-center rounded-lg text-secondary-foreground hover:bg-accent sm:hidden"
                download={file.name}
                href={file.url}
                title={copy.download}
              >
                <Download aria-hidden="true" className="size-5" />
              </a>
            </>
          }
          closeLabel={copy.close}
          description={description}
          icon={<FileTypeIcon extension={messagingFileExtension(file.name) || undefined} size="sm" />}
          nextLabel={copy.next}
          onNext={count > 1 ? () => step(1) : undefined}
          onOpenChange={setOpen}
          onPrevious={count > 1 ? () => step(-1) : undefined}
          open={open}
          overlayNav={kind === "image" || kind === "video"}
          previousLabel={copy.previous}
          title={file.name}
        >
          <PreviewBody
            copy={copy}
            fallback={downloadButton}
            file={file}
            key={`${file.url}:${state?.index}`}
            kind={kind}
            zoom={ZOOM_STEPS[zoomIndex]}
          />
        </FileViewer>
      ) : null}
    </FilePreviewContext.Provider>
  );
}
