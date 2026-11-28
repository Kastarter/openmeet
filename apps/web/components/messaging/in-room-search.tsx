"use client";

import { SegmentedControl, cn } from "@openmeet/ui";
import { LoaderCircle, Search, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type {
  MessagingRoomDto,
  MessagingSearchResultDto,
} from "@/lib/messaging/contracts";
import { displayMessagingMentions } from "@/lib/messaging/mentions";

export type MessagingSearchResponse = {
  query: string;
  results: MessagingSearchResultDto[];
};

type InRoomSearchProps = {
  isArabic: boolean;
  // Lowercased Rocket.Chat username -> display name, so result previews do not
  // surface raw generated usernames like om_alex_1useralex.
  mentionNames: Record<string, string>;
  room: Pick<MessagingRoomDto, "id" | "displayName" | "kind">;
  onSelectResult: (result: MessagingSearchResultDto) => void;
  searchMessages: (
    query: string,
    roomId: string | undefined,
    signal: AbortSignal,
  ) => Promise<MessagingSearchResponse>;
};

const COPY = {
  ar: {
    allMessages: "كل الرسائل",
    clear: "مسح البحث",
    close: "إغلاق البحث",
    empty: "لا توجد رسائل مطابقة في هذا النطاق.",
    error: "تعذّر البحث في الرسائل. حاول مرة أخرى.",
    loading: "جارٍ البحث في الرسائل…",
    noMessageText: "(لا يوجد نص للرسالة)",
    placeholder: "البحث في هذه المحادثة",
    results: (count: number) => `${count} نتيجة`,
    retry: "إعادة المحاولة",
    search: "البحث في المحادثة",
    thisConversation: "هذه المحادثة",
  },
  en: {
    allMessages: "All messages",
    clear: "Clear search",
    close: "Close search",
    empty: "No messages matched this search.",
    error: "Couldn’t search messages. Try again.",
    loading: "Searching messages…",
    noMessageText: "(No message text)",
    placeholder: "Search this conversation",
    results: (count: number) => `${count} result${count === 1 ? "" : "s"}`,
    retry: "Try again",
    search: "Search this conversation",
    thisConversation: "This conversation",
  },
} as const;

function isAbortError(error: unknown) {
  return (
    error instanceof DOMException
      ? error.name === "AbortError"
      : error instanceof Error && error.name === "AbortError"
  );
}

export function InRoomSearch({
  isArabic,
  mentionNames,
  onSelectResult,
  room,
  searchMessages,
}: InRoomSearchProps) {
  const copy = isArabic ? COPY.ar : COPY.en;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"all" | "room">("room");
  const [results, setResults] = useState<MessagingSearchResultDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchAttempt, setSearchAttempt] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const previousRoomIdRef = useRef(room.id);
  const panelId = useId();

  const cancelPendingSearch = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    requestIdRef.current += 1;
  }, []);

  const resetSearch = useCallback(() => {
    cancelPendingSearch();
    setQuery("");
    setResults([]);
    setLoading(false);
    setError(null);
  }, [cancelPendingSearch]);

  const closePanel = useCallback(
    (restoreFocus = false) => {
      resetSearch();
      setScope("room");
      setOpen(false);
      if (restoreFocus) {
        window.requestAnimationFrame(() => triggerRef.current?.focus());
      }
    },
    [resetSearch],
  );

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (previousRoomIdRef.current === room.id) return;
    previousRoomIdRef.current = room.id;
    closePanel();
  }, [closePanel, room.id]);

  useEffect(() => {
    if (!open) return;
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      cancelPendingSearch();
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    controllerRef.current = controller;
    setLoading(true);
    const timer = window.setTimeout(() => {
      searchMessages(
        normalizedQuery,
        scope === "room" ? room.id : undefined,
        controller.signal,
      )
        .then((response) => {
          if (requestIdRef.current !== requestId) return;
          setResults(response.results);
        })
        .catch((caught) => {
          if (requestIdRef.current !== requestId || isAbortError(caught)) return;
          setError(copy.error);
        })
        .finally(() => {
          if (requestIdRef.current === requestId) setLoading(false);
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
      if (controllerRef.current === controller) controllerRef.current = null;
    };
  }, [
    cancelPendingSearch,
    copy.error,
    open,
    query,
    room.id,
    scope,
    searchAttempt,
    searchMessages,
  ]);

  useEffect(
    () => () => {
      controllerRef.current?.abort();
    },
    [],
  );

  function openPanel() {
    setOpen(true);
  }

  function changeQuery(value: string) {
    cancelPendingSearch();
    setQuery(value);
    setResults([]);
    setLoading(false);
    setError(null);
  }

  function changeScope(nextScope: "all" | "room") {
    if (scope === nextScope) return;
    cancelPendingSearch();
    setScope(nextScope);
    setResults([]);
    setLoading(false);
    setError(null);
  }

  function retrySearch() {
    if (!query.trim()) return;
    cancelPendingSearch();
    setResults([]);
    setLoading(false);
    setError(null);
    setSearchAttempt((current) => current + 1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    closePanel(true);
  }

  function chooseResult(result: MessagingSearchResultDto) {
    closePanel();
    onSelectResult(result);
  }

  return (
    <div className="relative shrink-0">
      <button
        aria-controls={open ? panelId : undefined}
        aria-expanded={open}
        aria-label={copy.search}
        className="inline-flex size-8 items-center justify-center rounded-md text-secondary-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-accent aria-expanded:text-foreground max-sm:size-11"
        onClick={() => (open ? closePanel(true) : openPanel())}
        ref={triggerRef}
        title={copy.search}
        type="button"
      >
        <Search aria-hidden="true" size={16} />
      </button>

      {open ? (
        <div
          aria-label={copy.search}
          className="absolute end-0 top-[calc(100%+8px)] z-30 max-h-[min(30rem,calc(100vh-7rem))] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-border bg-dialog p-2.5 shadow-lg"
          id={panelId}
          onKeyDown={handleKeyDown}
          role="dialog"
        >
          <div className="flex items-center gap-1.5">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">{copy.search}</span>
              <Search aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                autoComplete="off"
                className={cn(
                  "h-10 w-full rounded-lg border border-border bg-background ps-9 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-border-prominent max-sm:h-11 [&::-webkit-search-cancel-button]:appearance-none",
                  query ? "pe-10" : "pe-3",
                )}
                maxLength={120}
                onChange={(event) => changeQuery(event.target.value)}
                placeholder={scope === "room" ? copy.placeholder : copy.allMessages}
                ref={inputRef}
                type="search"
                value={query}
              />
              {query ? (
                <button
                  aria-label={copy.clear}
                  className="absolute end-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                  onClick={() => changeQuery("")}
                  title={copy.clear}
                  type="button"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </label>
            <button
              aria-label={copy.close}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-md text-secondary-foreground hover:bg-accent hover:text-foreground max-sm:size-11"
              onClick={() => closePanel(true)}
              title={copy.close}
              type="button"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>

          <SegmentedControl
            aria-label={isArabic ? "نطاق البحث" : "Search scope"}
            className="mt-2.5"
            fullWidth
            onValueChange={changeScope}
            options={[
              { label: copy.thisConversation, value: "room" },
              { label: copy.allMessages, value: "all" },
            ]}
            value={scope}
          />

          {query.trim() ? (
            <div aria-live="polite" className="mt-2">
              {loading ? (
                <p className="mx-1 my-2 flex items-center gap-2 text-sm text-secondary-foreground">
                  <LoaderCircle aria-hidden="true" className="portal-messaging-spin size-4" />
                  {copy.loading}
                </p>
              ) : error ? (
                <div className="mx-1 my-2 text-sm text-destructive" role="alert">
                  <p>{error}</p>
                  <button
                    className="mt-2 inline-flex h-9 items-center rounded-md border border-border px-3 text-foreground hover:bg-accent"
                    onClick={retrySearch}
                    type="button"
                  >
                    {copy.retry}
                  </button>
                </div>
              ) : results.length ? (
                <>
                  <p className="mx-1 my-2 text-xs text-secondary-foreground">{copy.results(results.length)}</p>
                  <div>
                    {results.map((result) => (
                      <button
                        className="flex min-h-11 w-full flex-col items-start gap-0.5 rounded-lg px-2.5 py-2 text-start text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                        key={`${result.room.id}:${result.message.id}`}
                        onClick={() => chooseResult(result)}
                        type="button"
                      >
                        {scope === "all" ? (
                          <span className="text-xs text-secondary-foreground" dir="auto">
                            {result.room.kind === "channel" ? "#" : ""}
                            {result.room.displayName}
                          </span>
                        ) : null}
                        <strong className="text-[13px] font-semibold" dir="auto">
                          {result.message.sender.name}
                        </strong>
                        <span className="line-clamp-2 text-[13px] text-secondary-foreground" dir="auto">
                          {displayMessagingMentions(
                            result.message.text.trim(),
                            mentionNames,
                          ) || copy.noMessageText}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mx-1 my-2 text-sm text-secondary-foreground">{copy.empty}</p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
