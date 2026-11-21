"use client";

import { LoaderCircle, Search, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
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

  const panelStyle: CSSProperties = {
    background: "var(--card)",
    border: "1px solid var(--line)",
    borderRadius: 14,
    boxShadow: "0 16px 36px color-mix(in srgb, var(--fg) 18%, transparent)",
    insetInlineEnd: 0,
    maxHeight: "min(30rem, calc(100vh - 7rem))",
    overflowY: "auto",
    padding: 10,
    position: "absolute",
    top: "calc(100% + 8px)",
    width: "min(22rem, calc(100vw - 1.5rem))",
    zIndex: 30,
  };

  const compactActionStyle: CSSProperties = {
    alignItems: "center",
    background: "transparent",
    border: 0,
    borderRadius: 8,
    color: "var(--fg2)",
    cursor: "pointer",
    display: "inline-flex",
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    padding: 0,
  };

  return (
    <div style={{ flex: "0 0 auto", position: "relative" }}>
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
          id={panelId}
          onKeyDown={handleKeyDown}
          role="dialog"
          style={panelStyle}
        >
          <div style={{ alignItems: "center", display: "flex", gap: 6 }}>
            <label style={{ flex: 1, minWidth: 0, position: "relative" }}>
              <span className="sr-only">{copy.search}</span>
              <input
                autoComplete="off"
                maxLength={120}
                onChange={(event) => changeQuery(event.target.value)}
                placeholder={scope === "room" ? copy.placeholder : copy.allMessages}
                ref={inputRef}
                style={{ minHeight: 44, paddingInlineEnd: query ? 42 : 12, width: "100%" }}
                type="search"
                value={query}
              />
              {query ? (
                <button
                  aria-label={copy.clear}
                  onClick={() => changeQuery("")}
                  style={{ ...compactActionStyle, insetInlineEnd: 0, position: "absolute", top: 0 }}
                  title={copy.clear}
                  type="button"
                >
                  <X aria-hidden="true" size={17} />
                </button>
              ) : null}
            </label>
            <button
              aria-label={copy.close}
              onClick={() => closePanel(true)}
              style={compactActionStyle}
              title={copy.close}
              type="button"
            >
              <X aria-hidden="true" size={18} />
            </button>
          </div>

          <div
            aria-label={isArabic ? "نطاق البحث" : "Search scope"}
            role="group"
            style={{ display: "flex", gap: 6, marginBlock: 10 }}
          >
            <button
              aria-pressed={scope === "room"}
              onClick={() => changeScope("room")}
              style={{
                background: scope === "room" ? "var(--teal)" : "transparent",
                border: "1px solid var(--line)",
                borderRadius: 9,
                color: scope === "room" ? "var(--teal-on)" : "var(--fg)",
                cursor: "pointer",
                flex: 1,
                minHeight: 44,
                paddingInline: 10,
              }}
              type="button"
            >
              {copy.thisConversation}
            </button>
            <button
              aria-pressed={scope === "all"}
              onClick={() => changeScope("all")}
              style={{
                background: scope === "all" ? "var(--teal)" : "transparent",
                border: "1px solid var(--line)",
                borderRadius: 9,
                color: scope === "all" ? "var(--teal-on)" : "var(--fg)",
                cursor: "pointer",
                flex: 1,
                minHeight: 44,
                paddingInline: 10,
              }}
              type="button"
            >
              {copy.allMessages}
            </button>
          </div>

          {query.trim() ? (
            <div aria-live="polite">
              {loading ? (
                <p style={{ alignItems: "center", color: "var(--fg2)", display: "flex", gap: 8, margin: "8px 4px" }}>
                  <LoaderCircle aria-hidden="true" className="portal-messaging-spin" size={16} />
                  {copy.loading}
                </p>
              ) : error ? (
                <div role="alert" style={{ color: "var(--danger, #b42318)", margin: "8px 4px" }}>
                  <p style={{ margin: 0 }}>{error}</p>
                  <button
                    onClick={retrySearch}
                    style={{
                      ...compactActionStyle,
                      border: "1px solid currentColor",
                      marginBlockStart: 8,
                      minWidth: "auto",
                      paddingInline: 12,
                    }}
                    type="button"
                  >
                    {copy.retry}
                  </button>
                </div>
              ) : results.length ? (
                <>
                  <p style={{ color: "var(--fg2)", fontSize: 12, margin: "8px 4px" }}>
                    {copy.results(results.length)}
                  </p>
                  <div>
                    {results.map((result) => (
                      <button
                        key={`${result.room.id}:${result.message.id}`}
                        onClick={() => chooseResult(result)}
                        style={{
                          alignItems: "flex-start",
                          background: "transparent",
                          border: 0,
                          borderRadius: 10,
                          color: "var(--fg)",
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          gap: 2,
                          minHeight: 44,
                          padding: "9px 10px",
                          textAlign: "start",
                          width: "100%",
                        }}
                        type="button"
                      >
                        {scope === "all" ? (
                          <span dir="auto" style={{ color: "var(--fg2)", fontSize: 12 }}>
                            {result.room.kind === "channel" ? "#" : ""}
                            {result.room.displayName}
                          </span>
                        ) : null}
                        <strong dir="auto" style={{ fontSize: 13 }}>
                          {result.message.sender.name}
                        </strong>
                        <span dir="auto" style={{ color: "var(--fg2)", fontSize: 13 }}>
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
                <p style={{ color: "var(--fg2)", margin: "8px 4px" }}>{copy.empty}</p>
              )}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
