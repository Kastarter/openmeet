"use client";

/* eslint-disable @next/next/no-img-element -- Authenticated proxy images cannot go through the Next.js image optimizer. */

import {
  Button,
  DropdownMenu,
  FileTypeIcon,
  FileViewer,
  FileViewerClose,
  FileViewerIconButton,
  FileViewerState,
  FileViewerZoom,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
} from "@openmeet/ui";
import {
  ChevronLeft,
  Download,
  Ellipsis,
  ExternalLink,
  FileQuestion,
  Link2,
  MessageSquareText,
  PanelRight,
} from "lucide-react";
import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
import { absolutePortalUrl, copyText } from "@/lib/clipboard";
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
  /** Message that carries the file, for the header and the thread panel. */
  messageId?: string;
}

/** Who shared a file, where, and the conversation around it. */
export interface FilePreviewSource {
  avatar: ReactNode;
  roomLabel: string;
  senderName: string;
  sentAt: string;
  /**
   * The whole thread (parent, replies, reply composer), shown in the side
   * panel. It manages its own scrolling and should fill the height.
   */
  thread?: ReactNode;
  onShowInConversation?: () => void;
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
  onPageChange,
  zoom,
}: {
  copy: PreviewCopy;
  fallback: ReactNode;
  file: PreviewFile;
  kind: MessagingPreviewKind;
  onPageChange: (page: number, total: number) => void;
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
      return <PdfPreview copy={copy} fallback={fallback} onPageChange={onPageChange} url={file.url} zoom={zoom} />;
    case "office":
      return (
        <PdfPreview
          copy={copy}
          fallback={fallback}
          onPageChange={onPageChange}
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

const PANEL_STORAGE_KEY = "openmeet.filePreview.panel";

function readPanelPreference() {
  try {
    return window.localStorage.getItem(PANEL_STORAGE_KEY) !== "hidden";
  } catch {
    return true;
  }
}

function DetailRow({ label, children }: { children: ReactNode; label: string }) {
  return (
    <div className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 py-1.5 text-[13px]">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-foreground" dir="auto">
        {children}
      </dd>
    </div>
  );
}

export function FilePreviewProvider({
  children,
  describe,
  gallery,
  isArabic = false,
  onActiveFileChange,
}: {
  children: ReactNode;
  /** Sender, room and thread for a file, when it came from a message. */
  describe?: (file: PreviewFile) => FilePreviewSource | null;
  /** Called with the file on screen, and with null when the viewer closes. */
  onActiveFileChange?: (file: PreviewFile | null) => void;
  gallery?: readonly PreviewFile[];
  isArabic?: boolean;
}) {
  const copy = isArabic ? PREVIEW_COPY_AR : PREVIEW_COPY_EN;
  const [state, setState] = useState<{ files: PreviewFile[]; index: number } | null>(null);
  const [open, setOpen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(2);
  const [pageInfo, setPageInfo] = useState<{ page: number; total: number } | null>(null);
  const [panelOpen, setPanelOpen] = useState(true);
  const [panelTab, setPanelTab] = useState<"thread" | "details">("thread");
  // Under 1024px the panel covers the viewer only while this is on.
  const [compactPanelOpen, setCompactPanelOpen] = useState(false);

  const openPreview = useCallback((files: PreviewFile[], index: number) => {
    if (!files[index]) return;
    setState({ files, index });
    setZoomIndex(2);
    setPageInfo(null);
    setPanelOpen(readPanelPreference());
    setCompactPanelOpen(false);
    setPanelTab("thread");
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
  const source = file && describe ? describe(file) : null;
  const activeFile = open ? file : null;
  const onActiveFileChangeRef = useRef(onActiveFileChange);
  useEffect(() => {
    onActiveFileChangeRef.current = onActiveFileChange;
  });
  useEffect(() => {
    onActiveFileChangeRef.current?.(activeFile);
    // Only a different file (or closing) is a change; the object is rebuilt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFile?.url, activeFile?.messageId]);
  const step = (delta: number) => {
    setState((current) =>
      current
        ? { ...current, index: (current.index + delta + current.files.length) % current.files.length }
        : current,
    );
    setZoomIndex(2);
    setPageInfo(null);
  };
  const togglePanel = () => {
    setPanelOpen((current) => {
      try {
        window.localStorage.setItem(PANEL_STORAGE_KEY, current ? "hidden" : "shown");
      } catch {
        // Storage can be blocked; the panel still toggles for this session.
      }
      return !current;
    });
  };
  const copyFileLink = async () => {
    if (!file) return;
    try {
      await copyText(absolutePortalUrl(file.url));
      toast.success(copy.linkCopied, { duration: 1600 });
    } catch {
      toast.error(copy.linkCopyFailed);
    }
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

  const extension = file ? messagingFileExtension(file.name).toUpperCase() : "";
  const position = count > 1 ? `${(state?.index ?? 0) + 1} ${copy.of} ${count}` : null;
  const description = file
    ? source
      ? [`${source.sentAt} ${copy.in} ${source.roomLabel}`, file.name].join(" · ")
      : [formatMessagingFileSize(file.size), extension || null, position].filter(Boolean).join(" · ")
    : undefined;

  const details = file ? (
    <dl className="px-4 py-3">
      <DetailRow label={copy.detailsName}>{file.name}</DetailRow>
      {extension ? <DetailRow label={copy.detailsType}>{extension}</DetailRow> : null}
      {file.size != null ? <DetailRow label={copy.detailsSize}>{formatMessagingFileSize(file.size)}</DetailRow> : null}
      {source ? (
        <>
          <DetailRow label={copy.detailsSharedBy}>{source.senderName}</DetailRow>
          <DetailRow label={copy.detailsSharedIn}>{source.roomLabel}</DetailRow>
          <DetailRow label={copy.detailsDate}>{source.sentAt}</DetailRow>
        </>
      ) : null}
      {position ? <DetailRow label={copy.detailsPosition}>{position}</DetailRow> : null}
    </dl>
  ) : null;

  const aside =
    file && source && (panelOpen || compactPanelOpen) ? (
      <Tabs
        className="flex min-h-0 flex-1 flex-col"
        onValueChange={(next) => setPanelTab(next as "thread" | "details")}
        value={source.thread ? panelTab : "details"}
      >
        <div className="flex h-14 shrink-0 items-end gap-2 border-b border-border ps-3 pe-2">
          {compactPanelOpen ? (
            <FileViewerIconButton
              className="mb-2 lg:hidden"
              label={copy.backToFile}
              onClick={() => setCompactPanelOpen(false)}
            >
              <ChevronLeft aria-hidden="true" className="rtl:-scale-x-100" />
            </FileViewerIconButton>
          ) : null}
          <TabsList align="start" className="min-w-0 flex-1 border-none" size="sm" variant="bordered">
            {source.thread ? <TabsTrigger value="thread">{copy.thread}</TabsTrigger> : null}
            <TabsTrigger value="details">{copy.details}</TabsTrigger>
          </TabsList>
          <FileViewerClose className="mb-2.5" label={copy.close} />
        </div>
        {source.thread ? (
          <TabsContent className="flex min-h-0 flex-1 flex-col" value="thread">
            {source.thread}
          </TabsContent>
        ) : null}
        <TabsContent className="min-h-0 flex-1 overflow-y-auto" value="details">
          {details}
        </TabsContent>
      </Tabs>
    ) : undefined;

  const openUrl = file ? (kind === "office" ? messagingFilePreviewUrl(file.url, "pdf") : file.url) : "";
  const toolbar = file ? (
    <>
      {zoomable(kind) ? (
        <FileViewerZoom
          canZoomIn={zoomIndex < ZOOM_STEPS.length - 1}
          canZoomOut={zoomIndex > 0}
          onReset={() => setZoomIndex(2)}
          onZoomIn={() => setZoomIndex((current) => Math.min(ZOOM_STEPS.length - 1, current + 1))}
          onZoomOut={() => setZoomIndex((current) => Math.max(0, current - 1))}
          percent={Math.round(ZOOM_STEPS[zoomIndex] * 100)}
          resetLabel={copy.zoomReset}
          zoomInLabel={copy.zoomIn}
          zoomOutLabel={copy.zoomOut}
        />
      ) : null}
      {(kind === "pdf" || kind === "office") && pageInfo ? (
        <span className="ms-2 whitespace-nowrap text-[13px] tabular-nums text-secondary-foreground" aria-live="polite">
          {copy.page.replace("{page}", String(pageInfo.page)).replace("{total}", String(pageInfo.total))}
        </span>
      ) : null}
      {position && source ? (
        <span className="ms-2 text-[13px] tabular-nums text-muted-foreground max-sm:hidden">
          {copy.filePosition
            .replace("{index}", String((state?.index ?? 0) + 1))
            .replace("{count}", String(count))}
        </span>
      ) : null}
      <span className="flex-1" />
      <a
        aria-label={copy.download}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11"
        download={file.name}
        href={file.url}
        title={copy.download}
      >
        <Download aria-hidden="true" className="size-[18px]" />
      </a>
      <a
        aria-label={copy.openInNewTab}
        // On phones the toolbar is full with the Thread button; this moves into More.
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11 max-sm:hidden"
        href={openUrl}
        rel="noopener noreferrer"
        target="_blank"
        title={copy.openInNewTab}
      >
        <ExternalLink aria-hidden="true" className="size-[18px]" />
      </a>
      {source?.thread ? (
        <FileViewerIconButton
          className="lg:hidden"
          label={copy.thread}
          onClick={() => {
            setPanelTab("thread");
            setCompactPanelOpen(true);
          }}
        >
          <MessageSquareText aria-hidden="true" />
        </FileViewerIconButton>
      ) : null}
      {source ? (
        <FileViewerIconButton
          aria-pressed={panelOpen}
          className="max-lg:hidden"
          label={panelOpen ? copy.hidePanel : copy.showPanel}
          onClick={togglePanel}
        >
          <PanelRight aria-hidden="true" />
        </FileViewerIconButton>
      ) : null}
      <DropdownMenu>
        <DropdownMenu.Trigger
          render={
            <FileViewerIconButton label={copy.moreActions}>
              <Ellipsis aria-hidden="true" />
            </FileViewerIconButton>
          }
        />
        <DropdownMenu.Popup align="end" className="dark w-56 py-1" side="top" sideOffset={6}>
          <DropdownMenu.Item
            className="mx-1 py-1.5 font-medium pointer-coarse:py-3 sm:hidden"
            icon={<ExternalLink />}
            onClick={() => window.open(openUrl, "_blank", "noopener,noreferrer")}
          >
            {copy.openInNewTab}
          </DropdownMenu.Item>
          <DropdownMenu.Item className="mx-1 py-1.5 font-medium pointer-coarse:py-3" icon={<Link2 />} onClick={() => void copyFileLink()}>
            {copy.copyLink}
          </DropdownMenu.Item>
          {source?.onShowInConversation ? (
            <DropdownMenu.Item
              className="mx-1 py-1.5 font-medium pointer-coarse:py-3"
              icon={<MessageSquareText />}
              onClick={() => {
                setOpen(false);
                source.onShowInConversation?.();
              }}
            >
              {copy.showInConversation}
            </DropdownMenu.Item>
          ) : null}
        </DropdownMenu.Popup>
      </DropdownMenu>
    </>
  ) : null;

  return (
    <FilePreviewContext.Provider value={value}>
      {children}
      {file ? (
        <FileViewer
          aside={aside}
          asideCompactOpen={compactPanelOpen && Boolean(aside)}
          closeLabel={copy.close}
          description={description}
          dir={isArabic ? "rtl" : "ltr"}
          icon={
            source ? (
              <span className="flex size-9 items-center justify-center overflow-hidden rounded-lg">{source.avatar}</span>
            ) : (
              <FileTypeIcon extension={messagingFileExtension(file.name) || undefined} size="sm" />
            )
          }
          nextLabel={copy.next}
          onNext={count > 1 ? () => step(1) : undefined}
          onOpenChange={setOpen}
          onPrevious={count > 1 ? () => step(-1) : undefined}
          open={open}
          overlayNav={kind === "image" || kind === "video"}
          previousLabel={copy.previous}
          title={source ? source.senderName : file.name}
          toolbar={toolbar}
        >
          <PreviewBody
            copy={copy}
            fallback={downloadButton}
            file={file}
            key={`${file.url}:${state?.index}`}
            kind={kind}
            onPageChange={(page, total) =>
              setPageInfo((current) =>
                current?.page === page && current.total === total ? current : { page, total },
              )
            }
            zoom={ZOOM_STEPS[zoomIndex]}
          />
        </FileViewer>
      ) : null}
    </FilePreviewContext.Provider>
  );
}
