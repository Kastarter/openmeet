"use client";

import { LoaderCircle, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { MessagingMessageContent } from "@/components/messaging-message-content";
import type {
  MessagingRoomFileEntryDto,
  MessagingRoomFilesPageDto,
  MessagingRoomFileType,
} from "@/lib/messaging/contracts";

type RoomDocumentsPanelProps = {
  open: boolean;
  roomId: string | null;
  roomName: string;
  isArabic: boolean;
  refreshToken: number;
  onClose: () => void;
  onOpenMessage: (messageId: string) => void;
};

type RoomFilesResponse =
  | { data: MessagingRoomFilesPageDto; ok: true }
  | { error?: string; message?: string; ok: false };

const FILE_TYPES: MessagingRoomFileType[] = [
  "all",
  "document",
  "image",
  "video",
  "audio",
];

function entryKey(entry: MessagingRoomFileEntryDto) {
  return `${entry.message.id}:${entry.file.id ?? entry.file.url ?? entry.file.name}`;
}

function mergeEntries(
  current: MessagingRoomFileEntryDto[],
  incoming: MessagingRoomFileEntryDto[],
) {
  const byKey = new Map(current.map((entry) => [entryKey(entry), entry]));
  for (const entry of incoming) {
    byKey.set(entryKey(entry), entry);
  }
  return [...byKey.values()].sort(
    (left, right) =>
      right.message.sentAt.localeCompare(left.message.sentAt) ||
      left.message.id.localeCompare(right.message.id) ||
      (left.file.id ?? left.file.url ?? left.file.name).localeCompare(
        right.file.id ?? right.file.url ?? right.file.name,
      ),
  );
}

function safeResponseMessage(payload: unknown) {
  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof payload.message === "string" &&
    payload.message.trim()
  ) {
    return payload.message.trim().slice(0, 280);
  }
  return "Shared files could not be loaded. Please try again.";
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

export function RoomDocumentsPanel({
  open,
  roomId,
  roomName,
  isArabic,
  refreshToken,
  onClose,
  onOpenMessage,
}: RoomDocumentsPanelProps) {
  const [selectedType, setSelectedType] = useState<MessagingRoomFileType>("all");
  const [entries, setEntries] = useState<MessagingRoomFileEntryDto[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [initialLoading, setInitialLoading] = useState(false);
  const [moreLoading, setMoreLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const requestGeneration = useRef(0);
  const requestController = useRef<AbortController | null>(null);

  const copy = isArabic
    ? {
        all: "كل الملفات",
        audio: "صوت",
        close: "إغلاق الملفات المشتركة",
        document: "مستندات",
        emptyComplete: "لا توجد ملفات مشتركة تطابق عامل التصفية هذا.",
        emptyMore: "لا توجد ملفات مطابقة في هذه الصفحة. حمّل الرسائل الأقدم لمواصلة البحث.",
        files: "الملفات المشتركة",
        filter: "تصفية الملفات",
        image: "صور",
        loadMore: "تحميل المزيد",
        retry: "إعادة المحاولة",
        video: "فيديو",
        viewMessage: "عرض الرسالة",
      }
    : {
        all: "All files",
        audio: "Audio",
        close: "Close shared files",
        document: "Documents",
        emptyComplete: "No shared files match this filter.",
        emptyMore: "No matching files in this page. Load older messages to continue looking.",
        files: "Shared files",
        filter: "Filter files",
        image: "Images",
        loadMore: "Load more",
        retry: "Retry",
        video: "Video",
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

  useEffect(() => {
    const generation = ++requestGeneration.current;
    requestController.current?.abort();
    requestController.current = null;

    if (!open || !roomId) {
      return;
    }

    const controller = new AbortController();
    requestController.current = controller;
    setEntries([]);
    setHasMore(false);
    setNextOffset(null);
    setError(null);
    setInitialLoading(true);
    setMoreLoading(false);

    const loadInitialPage = async () => {
      try {
        const response = await fetch(
          `/api/messaging/rooms/${encodeURIComponent(roomId)}/files?type=${encodeURIComponent(selectedType)}&count=50&offset=0`,
          { cache: "no-store", signal: controller.signal },
        );
        const payload = (await response.json().catch(() => null)) as RoomFilesResponse | null;
        const page = roomFilesPage(payload);
        if (!response.ok || !page) {
          throw new Error(safeResponseMessage(payload));
        }
        if (requestGeneration.current !== generation || controller.signal.aborted) return;
        setEntries(mergeEntries([], page.files));
        setHasMore(page.hasMore);
        setNextOffset(page.nextOffset);
      } catch (caught) {
        if (controller.signal.aborted || requestGeneration.current !== generation) return;
        setError(
          caught instanceof Error && caught.message
            ? caught.message
            : "Shared files could not be loaded. Please try again.",
        );
      } finally {
        if (requestGeneration.current === generation && !controller.signal.aborted) {
          setInitialLoading(false);
          if (requestController.current === controller) requestController.current = null;
        }
      }
    };

    void loadInitialPage();
    return () => {
      requestGeneration.current += 1;
      requestController.current?.abort();
      requestController.current = null;
    };
  }, [open, refreshToken, retryToken, roomId, selectedType]);

  const loadMore = useCallback(async () => {
    if (!open || !roomId || !hasMore || nextOffset === null || moreLoading || initialLoading) {
      return;
    }
    const generation = requestGeneration.current;
    const controller = new AbortController();
    requestController.current?.abort();
    requestController.current = controller;
    setMoreLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/messaging/rooms/${encodeURIComponent(roomId)}/files?type=${encodeURIComponent(selectedType)}&count=50&offset=${nextOffset}`,
        { cache: "no-store", signal: controller.signal },
      );
      const payload = (await response.json().catch(() => null)) as RoomFilesResponse | null;
      const page = roomFilesPage(payload);
      if (!response.ok || !page) {
        throw new Error(safeResponseMessage(payload));
      }
      if (requestGeneration.current !== generation || controller.signal.aborted) return;
      setEntries((current) => mergeEntries(current, page.files));
      setHasMore(page.hasMore);
      setNextOffset(page.nextOffset);
    } catch (caught) {
      if (controller.signal.aborted || requestGeneration.current !== generation) return;
      setError(
        caught instanceof Error && caught.message
          ? caught.message
          : "Shared files could not be loaded. Please try again.",
      );
    } finally {
      if (requestGeneration.current === generation && !controller.signal.aborted) {
        setMoreLoading(false);
        if (requestController.current === controller) requestController.current = null;
      }
    }
  }, [hasMore, initialLoading, moreLoading, nextOffset, open, roomId, selectedType]);

  if (!open || !roomId) return null;

  return (
    <div
      className="portal-messaging-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.currentTarget === event.target) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="room-documents-title"
        aria-modal="true"
        className="portal-messaging-dialog portal-messaging-collection-dialog"
        dir={isArabic ? "rtl" : "ltr"}
        role="dialog"
      >
        <div className="portal-messaging-dialog-header">
          <div>
            <span className="portal-messaging-eyebrow" dir="auto">
              {roomName}
            </span>
            <h2 id="room-documents-title">{copy.files}</h2>
          </div>
          <button aria-label={copy.close} onClick={onClose} title={copy.close} type="button">
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <label style={{ display: "grid", gap: 7 }}>
          <span>{copy.filter}</span>
          <select
            aria-label={copy.filter}
            onChange={(event) => setSelectedType(event.target.value as MessagingRoomFileType)}
            value={selectedType}
          >
            {FILE_TYPES.map((type) => (
              <option key={type} value={type}>
                {copy[type]}
              </option>
            ))}
          </select>
        </label>

        <div className="portal-messaging-collection-list" aria-live="polite" style={{ marginTop: 16 }}>
          {initialLoading ? (
            <p className="portal-messaging-collection-state">
              <LoaderCircle className="portal-messaging-spin" size={17} />
              {isArabic ? "جارٍ تحميل الملفات المشتركة…" : "Loading shared files…"}
            </p>
          ) : entries.length ? (
            entries.map((entry) => (
              <article
                key={entryKey(entry)}
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  display: "grid",
                  gap: 12,
                  padding: 12,
                }}
              >
                <div
                  className="portal-messaging-collection-meta"
                  style={{ justifyContent: "space-between" }}
                >
                  <strong dir="auto">{entry.message.sender.name}</strong>
                  <time dateTime={entry.message.sentAt} dir="auto">
                    {dateFormatter.format(new Date(entry.message.sentAt))}
                  </time>
                </div>
                <div dir="auto">
                  <MessagingMessageContent
                    message={{ attachments: [], files: [entry.file], text: "" }}
                  />
                </div>
                <div>
                  <button
                    className="portal-messaging-collection-button"
                    onClick={() => onOpenMessage(entry.message.id)}
                    type="button"
                  >
                    {copy.viewMessage}
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p className="portal-messaging-collection-state">
              {hasMore ? copy.emptyMore : copy.emptyComplete}
            </p>
          )}
        </div>

        {error ? (
          <p role="alert" style={{ color: "var(--danger)", margin: "12px 0 0" }}>
            {error}
          </p>
        ) : null}

        {!initialLoading && (hasMore || error) ? (
          <div className="portal-messaging-dialog-actions">
            {error ? (
              <button onClick={() => setRetryToken((token) => token + 1)} type="button">
                {copy.retry}
              </button>
            ) : null}
            {hasMore ? (
              <button disabled={moreLoading} onClick={() => void loadMore()} type="button">
                {moreLoading ? (
                  <LoaderCircle className="portal-messaging-spin" size={16} />
                ) : null}
                {copy.loadMore}
              </button>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
