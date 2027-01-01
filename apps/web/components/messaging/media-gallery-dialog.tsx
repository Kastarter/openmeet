"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import { Button, Dialog, EmptyState, FileTypeIcon, Tabs } from "@openmeet/ui";
import { Download, FileText, Image as ImageIcon, LoaderCircle, Play } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { VoiceMessagePlayer } from "@/components/messaging/voice-message";
import type {
  MessagingRoomFileEntryDto,
  MessagingRoomFilesPageDto,
} from "@/lib/messaging/contracts";
import {
  formatMessagingFileSize,
  messagingFileKind,
  messagingFileProxyId,
} from "@/lib/messaging/files";

/**
 * Gallery over the room's real shared files. It reads the same
 * `/api/messaging/rooms/<id>/files` page seam the shared-files panel used, so
 * there is exactly one server contract behind media and documents, and every
 * URL rendered here is an authenticated message-bound portal proxy URL.
 */

const PAGE_SIZE = 50;

type GalleryTab = "files" | "media";

interface LoadedPage {
  entries: MessagingRoomFileEntryDto[];
  error: string | null;
  hasMore: boolean;
  /** Identifies the room/refresh/retry combination this page was loaded for. */
  key: string;
  nextOffset: number | null;
}

const EMPTY_PAGE: Omit<LoadedPage, "key"> = {
  entries: [],
  error: null,
  hasMore: false,
  nextOffset: null,
};

type RoomFilesResponse =
  | { data: MessagingRoomFilesPageDto; ok: true }
  | { error?: string; message?: string; ok: false };

function entryKey(entry: MessagingRoomFileEntryDto) {
  return `${entry.message.id}:${entry.file.id ?? entry.file.url ?? entry.file.name}`;
}

function mergeEntries(
  current: MessagingRoomFileEntryDto[],
  incoming: MessagingRoomFileEntryDto[],
) {
  const byKey = new Map(current.map((entry) => [entryKey(entry), entry]));
  for (const entry of incoming) byKey.set(entryKey(entry), entry);
  return [...byKey.values()].sort(
    (left, right) =>
      right.message.sentAt.localeCompare(left.message.sentAt) ||
      left.message.id.localeCompare(right.message.id) ||
      (left.file.id ?? left.file.url ?? left.file.name).localeCompare(
        right.file.id ?? right.file.url ?? right.file.name,
      ),
  );
}

function roomFilesPage(payload: unknown): MessagingRoomFilesPageDto | null {
  if (
    !payload ||
    typeof payload !== "object" ||
    !("ok" in payload) ||
    payload.ok !== true ||
    !("data" in payload) ||
    !payload.data ||
    typeof payload.data !== "object"
  ) {
    return null;
  }
  const data = payload.data as Partial<MessagingRoomFilesPageDto>;
  return Array.isArray(data.files) &&
    typeof data.hasMore === "boolean" &&
    typeof data.offset === "number" &&
    typeof data.scannedMessages === "number" &&
    (data.nextOffset === null || typeof data.nextOffset === "number")
    ? (data as MessagingRoomFilesPageDto)
    : null;
}

function safeResponseMessage(payload: unknown, fallback: string) {
  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof payload.message === "string" &&
    payload.message.trim()
  ) {
    return payload.message.trim().slice(0, 280);
  }
  return fallback;
}

/** Only proxy-bound files are renderable; anything else is skipped. */
function proxyUrl(entry: MessagingRoomFileEntryDto) {
  const url = entry.file.url;
  return url && messagingFileProxyId(url) ? url : null;
}

function fileExtension(name: string) {
  const parts = name.split(".");
  return parts.length > 1 ? (parts.pop() ?? "").toLocaleLowerCase("en") : "";
}

export function MediaGalleryDialog({
  isArabic,
  onOpenChange,
  onOpenMessage,
  open,
  refreshToken,
  roomId,
  roomName,
}: {
  isArabic: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenMessage: (messageId: string) => void;
  open: boolean;
  refreshToken: number;
  roomId: string | null;
  roomName: string;
}) {
  const [tab, setTab] = useState<GalleryTab>("media");
  const [moreLoading, setMoreLoading] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const requestController = useRef<AbortController | null>(null);

  /**
   * The loaded page is stamped with the request it belongs to. Anything with a
   * stale stamp reads as "still loading", so a room change never needs a
   * synchronous state reset and can never show the previous room's files.
   */
  const requestKey = `${roomId ?? ""}|${refreshToken}|${retryToken}`;
  const [loaded, setLoaded] = useState<LoadedPage>({ ...EMPTY_PAGE, key: "" });
  const page = loaded.key === requestKey ? loaded : { ...EMPTY_PAGE, key: requestKey };
  const { entries, error, hasMore, nextOffset } = page;
  const initialLoading = Boolean(open && roomId) && loaded.key !== requestKey;

  const copy = isArabic
    ? {
        close: "إغلاق",
        download: "تنزيل",
        emptyFilesDescription: "لم تتم مشاركة أي ملفات في هذه المحادثة بعد.",
        emptyFilesTitle: "لا توجد ملفات",
        emptyMediaDescription: "لم تتم مشاركة أي صور أو مقاطع فيديو في هذه المحادثة بعد.",
        emptyMediaTitle: "لا توجد وسائط",
        files: "الملفات",
        loading: "جارٍ تحميل الملفات المشتركة…",
        loadMore: "تحميل المزيد",
        media: "الوسائط",
        retry: "إعادة المحاولة",
        sharedIn: (name: string) => `تمت المشاركة في ${name}`,
        title: "الوسائط والملفات",
        viewMessage: "عرض الرسالة",
      }
    : {
        close: "Close",
        download: "Download",
        emptyFilesDescription: "No documents have been shared in this conversation yet.",
        emptyFilesTitle: "No files",
        emptyMediaDescription: "No photos or videos have been shared in this conversation yet.",
        emptyMediaTitle: "No media",
        files: "Files",
        loading: "Loading shared files…",
        loadMore: "Load more",
        media: "Media",
        retry: "Retry",
        sharedIn: (name: string) => `Shared in ${name}`,
        title: "Media & files",
        viewMessage: "View message",
      };

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(isArabic ? "ar" : "en", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    [isArabic],
  );

  const fetchErrorMessage = copy.retry;

  const fetchPage = useCallback(
    async (targetRoomId: string, offset: number, signal: AbortSignal) => {
      const response = await workspaceFetch(
        `/api/messaging/rooms/${encodeURIComponent(targetRoomId)}/files?type=all&count=${PAGE_SIZE}&offset=${offset}`,
        { cache: "no-store", signal },
      );
      const payload = (await response.json().catch(() => null)) as RoomFilesResponse | null;
      const parsed = roomFilesPage(payload);
      if (!response.ok || !parsed) {
        throw new Error(safeResponseMessage(payload, fetchErrorMessage));
      }
      return parsed;
    },
    [fetchErrorMessage],
  );

  useEffect(() => {
    requestController.current?.abort();
    requestController.current = null;
    if (!open || !roomId) return;

    const controller = new AbortController();
    requestController.current = controller;

    void (async () => {
      try {
        const parsed = await fetchPage(roomId, 0, controller.signal);
        if (controller.signal.aborted) return;
        setLoaded({
          entries: mergeEntries([], parsed.files),
          error: null,
          hasMore: parsed.hasMore,
          key: requestKey,
          nextOffset: parsed.nextOffset,
        });
      } catch (caught) {
        if (controller.signal.aborted) return;
        setLoaded({
          ...EMPTY_PAGE,
          error:
            caught instanceof Error && caught.message ? caught.message : fetchErrorMessage,
          key: requestKey,
        });
      } finally {
        if (requestController.current === controller) requestController.current = null;
      }
    })();

    return () => {
      controller.abort();
      if (requestController.current === controller) requestController.current = null;
    };
  }, [fetchErrorMessage, fetchPage, open, requestKey, roomId]);

  const loadMore = useCallback(async () => {
    if (!open || !roomId || !hasMore || nextOffset === null || moreLoading || initialLoading) {
      return;
    }
    const controller = new AbortController();
    requestController.current?.abort();
    requestController.current = controller;
    setMoreLoading(true);
    try {
      const parsed = await fetchPage(roomId, nextOffset, controller.signal);
      if (controller.signal.aborted) return;
      setLoaded((current) =>
        current.key === requestKey
          ? {
              entries: mergeEntries(current.entries, parsed.files),
              error: null,
              hasMore: parsed.hasMore,
              key: requestKey,
              nextOffset: parsed.nextOffset,
            }
          : current,
      );
    } catch (caught) {
      if (controller.signal.aborted) return;
      setLoaded((current) =>
        current.key === requestKey
          ? {
              ...current,
              error:
                caught instanceof Error && caught.message
                  ? caught.message
                  : fetchErrorMessage,
            }
          : current,
      );
    } finally {
      if (!controller.signal.aborted) setMoreLoading(false);
      if (requestController.current === controller) requestController.current = null;
    }
  }, [
    fetchErrorMessage,
    fetchPage,
    hasMore,
    initialLoading,
    moreLoading,
    nextOffset,
    open,
    requestKey,
    roomId,
  ]);

  const { files, media } = useMemo(() => {
    const media: MessagingRoomFileEntryDto[] = [];
    const files: MessagingRoomFileEntryDto[] = [];
    for (const entry of entries) {
      if (!proxyUrl(entry)) continue;
      const kind = messagingFileKind(entry.file.type);
      if (kind === "image" || kind === "video") media.push(entry);
      else files.push(entry);
    }
    return { files, media };
  }, [entries]);

  function describe(entry: MessagingRoomFileEntryDto) {
    return `${entry.file.name} — ${entry.message.sender.name}, ${dateFormatter.format(new Date(entry.message.sentAt))}`;
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <Dialog.Popup size="lg">
        <Dialog.Header>
          <Dialog.Title>{copy.title}</Dialog.Title>
          <Dialog.Description dir="auto">{copy.sharedIn(roomName)}</Dialog.Description>
        </Dialog.Header>
        <Dialog.Body>
          {initialLoading ? (
            <p
              aria-live="polite"
              className="flex items-center justify-center gap-2 py-12 text-sm text-secondary-foreground"
              role="status"
            >
              <LoaderCircle aria-hidden="true" className="portal-messaging-spin" size={16} />
              {copy.loading}
            </p>
          ) : (
            <Tabs onValueChange={(value) => setTab(value as GalleryTab)} value={tab}>
              <Tabs.List>
                <Tabs.Trigger value="media">
                  {copy.media} ({media.length})
                </Tabs.Trigger>
                <Tabs.Trigger value="files">
                  {copy.files} ({files.length})
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content className="mt-4" value="media">
                {media.length === 0 ? (
                  <EmptyState
                    description={copy.emptyMediaDescription}
                    icon={<ImageIcon aria-hidden="true" />}
                    size="sm"
                    title={copy.emptyMediaTitle}
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                    {media.map((entry) => {
                      const url = proxyUrl(entry);
                      const isVideo = messagingFileKind(entry.file.type) === "video";
                      return (
                        <button
                          aria-label={`${copy.viewMessage}: ${describe(entry)}`}
                          className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          key={entryKey(entry)}
                          onClick={() => onOpenMessage(entry.message.id)}
                          title={describe(entry)}
                          type="button"
                        >
                          {isVideo ? (
                            <>
                              <video
                                className="size-full object-cover"
                                preload="metadata"
                                src={url ?? undefined}
                              />
                              <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                                <Play aria-hidden="true" className="size-6 text-white" />
                              </span>
                            </>
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              alt={entry.file.name}
                              className="size-full object-cover transition-transform group-hover:scale-105"
                              decoding="async"
                              loading="lazy"
                              src={url ?? undefined}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </Tabs.Content>

              <Tabs.Content className="mt-4" value="files">
                {files.length === 0 ? (
                  <EmptyState
                    description={copy.emptyFilesDescription}
                    icon={<FileText aria-hidden="true" />}
                    size="sm"
                    title={copy.emptyFilesTitle}
                  />
                ) : (
                  <ul className="grid gap-1">
                    {files.map((entry) => {
                      const url = proxyUrl(entry);
                      const extension = fileExtension(entry.file.name);
                      const isAudio = messagingFileKind(entry.file.type) === "audio";
                      return (
                        <li
                          className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-accent"
                          key={entryKey(entry)}
                        >
                          <FileTypeIcon
                            className="shrink-0"
                            extension={extension || undefined}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium" dir="auto">
                              {entry.file.name}
                            </p>
                            <p className="truncate text-xs text-secondary-foreground" dir="auto">
                              {[
                                formatMessagingFileSize(entry.file.size),
                                entry.message.sender.name,
                                dateFormatter.format(new Date(entry.message.sentAt)),
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                            {isAudio ? (
                              <VoiceMessagePlayer file={entry.file} isArabic={isArabic} />
                            ) : null}
                          </div>
                          <Button
                            appearance="ghost"
                            aria-label={`${copy.viewMessage}: ${entry.file.name}`}
                            onClick={() => onOpenMessage(entry.message.id)}
                            size="sm"
                            variant="secondary"
                          >
                            {copy.viewMessage}
                          </Button>
                          {url ? (
                            <Button
                              appearance="ghost"
                              aria-label={`${copy.download}: ${entry.file.name}`}
                              render={
                                <a
                                  download={entry.file.name}
                                  href={url}
                                  rel="noopener noreferrer"
                                  target="_blank"
                                />
                              }
                              size="icon-sm"
                              variant="secondary"
                            >
                              <Download aria-hidden="true" className="size-4" />
                            </Button>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Tabs.Content>
            </Tabs>
          )}

          {error ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </Dialog.Body>
        <Dialog.Footer>
          {error ? (
            <Button
              appearance="outline"
              onClick={() => setRetryToken((token) => token + 1)}
              size="md"
              variant="secondary"
            >
              {copy.retry}
            </Button>
          ) : null}
          {hasMore && !initialLoading ? (
            <Button
              appearance="outline"
              disabled={moreLoading}
              loading={moreLoading}
              onClick={() => void loadMore()}
              size="md"
              variant="secondary"
            >
              {copy.loadMore}
            </Button>
          ) : null}
          <Dialog.Cancel appearance="solid" shape="rounded" size="md" variant="secondary">
            {copy.close}
          </Dialog.Cancel>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
}
