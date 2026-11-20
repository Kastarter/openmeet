"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import ReactMarkdown from "react-markdown";
import {
  AlertCircle,
  Bot,
  ChevronDown,
  ChevronUp,
  ListChecks,
  Mail,
  MessageCircle,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Square,
  UserRound,
} from "lucide-react";
import {
  linkifyMeetingEvidenceMarkers,
  meetingEvidenceIndexFromHref,
} from "@/lib/meeting-evidence";

type ChatRole = "assistant" | "user";
type ChatStatus = "aborted" | "complete" | "failed" | "streaming";

interface ChatMessage {
  content: string;
  createdAt: string;
  error: string | null;
  id: string;
  role: ChatRole;
  status: ChatStatus;
}

interface MeetingChatPanelProps {
  evidenceSegmentIndexes: number[];
  hasMeetingRecord: boolean;
  hasTranscript: boolean;
  meetingId: string;
  onEvidenceSelect: (segmentIndex: number) => void;
}

interface ActiveChatRequest {
  assistantMessageId: string;
  controller: AbortController;
  serverAssistantMessageId: string | null;
  userMessageId: string;
}

interface ThreadPage {
  hasMore: boolean;
  messages: ChatMessage[];
  nextCursor: string | null;
}

const FAILED_RESPONSE_MESSAGE =
  "I could not answer from this meeting right now. Please retry.";
const HISTORY_ERROR_MESSAGE =
  "Your meeting conversation could not be loaded. Please refresh and try again.";
const RATE_LIMIT_MESSAGE = "You have sent too many chat requests. Please wait before retrying.";

const suggestions = [
  {
    icon: ListChecks,
    label: "List action items",
    prompt: "List my action items from this meeting.",
  },
  {
    icon: Search,
    label: "Key decisions",
    prompt: "What did we decide in this meeting?",
  },
  {
    icon: Mail,
    label: "Draft follow-up email",
    prompt: "Draft a follow-up email to the participants.",
  },
  {
    icon: Sparkles,
    label: "Pricing discussion",
    prompt: "Summarize the pricing discussion.",
  },
] as const;

const panelStyle: CSSProperties = {
  background: "var(--card)",
  border: "1px solid var(--line)",
  borderRadius: "var(--r-lg)",
  boxShadow: "var(--sh)",
  display: "flex",
  flexDirection: "column",
  minHeight: "460px",
  overflow: "hidden",
};

function createLocalMessageId(role: ChatRole) {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return `local-${role}-${globalThis.crypto.randomUUID()}`;
  }

  return `local-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (!value || typeof value !== "object") {
    return false;
  }

  const message = value as Record<string, unknown>;

  return (
    typeof message.content === "string" &&
    typeof message.createdAt === "string" &&
    (message.error === null || typeof message.error === "string") &&
    typeof message.id === "string" &&
    (message.role === "assistant" || message.role === "user") &&
    (message.status === "aborted" ||
      message.status === "complete" ||
      message.status === "failed" ||
      message.status === "streaming")
  );
}

function normalizeHydratedMessage(message: ChatMessage): ChatMessage {
  if (message.role === "assistant" && message.status === "streaming") {
    return {
      ...message,
      error: "interrupted",
      status: "aborted",
    };
  }

  return message;
}

async function readFailureMetadata(response: Response) {
  let retryAfterSeconds = Number(response.headers.get("Retry-After"));

  try {
    const data = (await response.json()) as { retryAfterSeconds?: unknown };

    if (
      typeof data.retryAfterSeconds === "number" &&
      Number.isFinite(data.retryAfterSeconds)
    ) {
      retryAfterSeconds = data.retryAfterSeconds;
    }
  } catch {
    // Only structured retry metadata is consumed; server error text is not exposed.
  }

  return {
    retryAfterSeconds:
      Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0
        ? Math.ceil(retryAfterSeconds)
        : 0,
  };
}

async function readThreadPage(response: Response): Promise<ThreadPage> {
  const data = (await response.json()) as {
    hasMore?: unknown;
    messages?: unknown;
    nextCursor?: unknown;
  };

  if (
    typeof data.hasMore !== "boolean" ||
    !Array.isArray(data.messages) ||
    !data.messages.every(isChatMessage) ||
    (data.nextCursor !== null && typeof data.nextCursor !== "string")
  ) {
    throw new Error("Invalid meeting chat response");
  }

  return {
    hasMore: data.hasMore,
    messages: data.messages.map(normalizeHydratedMessage),
    nextCursor: data.nextCursor ?? null,
  };
}

function mergeMessages(older: ChatMessage[], current: ChatMessage[]) {
  const ids = new Set(older.map((message) => message.id));
  return [...older, ...current.filter((message) => !ids.has(message.id))];
}

function previousUserPrompt(messages: ChatMessage[], assistantMessageId: string) {
  const assistantIndex = messages.findIndex(
    (message) => message.id === assistantMessageId,
  );

  for (let index = assistantIndex - 1; index >= 0; index -= 1) {
    if (messages[index]?.role === "user") {
      return messages[index].content;
    }
  }

  return null;
}

function MessageMarkdown({
  children,
  onEvidenceSelect,
  validSegmentIndexes,
}: {
  children: string;
  onEvidenceSelect: (segmentIndex: number) => void;
  validSegmentIndexes: ReadonlySet<number>;
}) {
  const evidenceMarkdown = useMemo(
    () => linkifyMeetingEvidenceMarkers(children, validSegmentIndexes),
    [children, validSegmentIndexes],
  );

  return (
    <ReactMarkdown
      components={{
        a: ({ children: linkChildren, href, title }) => {
          const evidenceIndex = meetingEvidenceIndexFromHref(href);
          const linkText = Array.isArray(linkChildren)
            ? linkChildren.filter((child) => typeof child === "string").join("")
            : typeof linkChildren === "string"
              ? linkChildren
              : "";
          const looksLikeEvidenceMarker = /^S[1-9]\d*$/.test(linkText);

          if (
            evidenceIndex !== null &&
            validSegmentIndexes.has(evidenceIndex)
          ) {
            return (
              <button
                aria-label={`Show transcript evidence S${evidenceIndex}`}
                className="portal-chat-evidence-chip"
                onClick={() => onEvidenceSelect(evidenceIndex)}
                type="button"
              >
                [S{evidenceIndex}]
              </button>
            );
          }

          if (looksLikeEvidenceMarker) {
            return <span>[{linkText}]</span>;
          }

          return (
            <a href={href} title={title}>
              {linkChildren}
            </a>
          );
        },
        h1: ({ children: headingChildren }) => (
          <h4 style={{ fontSize: "12px", fontWeight: 700, margin: "8px 0 6px" }}>
            {headingChildren}
          </h4>
        ),
        h2: ({ children: headingChildren }) => (
          <h4 style={{ fontSize: "12px", fontWeight: 700, margin: "8px 0 6px" }}>
            {headingChildren}
          </h4>
        ),
        h3: ({ children: headingChildren }) => (
          <h4 style={{ fontSize: "12px", fontWeight: 700, margin: "8px 0 6px" }}>
            {headingChildren}
          </h4>
        ),
        li: ({ children: itemChildren }) => (
          <li style={{ marginBottom: "4px" }}>{itemChildren}</li>
        ),
        p: ({ children: paragraphChildren }) => (
          <p style={{ margin: "0 0 8px" }}>{paragraphChildren}</p>
        ),
        ul: ({ children: listChildren }) => (
          <ul style={{ margin: "0 0 8px", paddingLeft: "18px" }}>{listChildren}</ul>
        ),
      }}
    >
      {evidenceMarkdown}
    </ReactMarkdown>
  );
}

export function MeetingChatPanel({
  evidenceSegmentIndexes,
  hasMeetingRecord,
  hasTranscript,
  meetingId,
  onEvidenceSelect,
}: MeetingChatPanelProps) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hasEarlierMessages, setHasEarlierMessages] = useState(false);
  const [historyCursor, setHistoryCursor] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isLoadingEarlier, setIsLoadingEarlier] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);
  const activeRequestRef = useRef<ActiveChatRequest | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const validSegmentIndexes = useMemo(
    () => new Set(evidenceSegmentIndexes),
    [evidenceSegmentIndexes],
  );
  const sourceLabel = hasTranscript
    ? "Transcript ready"
    : hasMeetingRecord
      ? "Notes ready"
      : "No meeting record yet";
  const isBusy = isLoadingHistory || isStreaming;
  const scrollMarker = messages.at(-1)
    ? `${messages.at(-1)?.id}:${messages.at(-1)?.content.length}:${messages.at(-1)?.status}`
    : "empty";

  const persistStop = useCallback(
    async (messageId: string) => {
      try {
        await fetch(`/api/meetings/${meetingId}/chat`, {
          body: JSON.stringify({ action: "stop", messageId }),
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          keepalive: true,
          method: "PATCH",
        });
      } catch {
        // The request abort signal remains a second server-side stop path.
      }
    },
    [meetingId],
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [isStreaming, scrollMarker]);

  useEffect(() => {
    const controller = new AbortController();

    async function hydrateThread() {
      setIsLoadingHistory(true);

      try {
        const response = await fetch(`/api/meetings/${meetingId}/chat?limit=50`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          const metadata = await readFailureMetadata(response);

          if (response.status === 429) {
            setRetryAfterSeconds(metadata.retryAfterSeconds);
          }
          throw new Error("Meeting chat history request failed");
        }

        const page = await readThreadPage(response);

        if (!controller.signal.aborted) {
          setError(null);
          setHasEarlierMessages(page.hasMore);
          setHistoryCursor(page.nextCursor);
          setMessages(page.messages);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(HISTORY_ERROR_MESSAGE);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingHistory(false);
        }
      }
    }

    void hydrateThread();
    return () => controller.abort();
  }, [meetingId]);

  useEffect(() => {
    if (retryAfterSeconds <= 0) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setRetryAfterSeconds((current) => Math.max(0, current - 1));
    }, 1_000);

    return () => window.clearTimeout(timeoutId);
  }, [retryAfterSeconds]);

  useEffect(() => {
    return () => {
      const activeRequest = activeRequestRef.current;

      if (!activeRequest) {
        return;
      }

      if (activeRequest.serverAssistantMessageId) {
        void persistStop(activeRequest.serverAssistantMessageId);
      }
      activeRequest.controller.abort();
      activeRequestRef.current = null;
    };
  }, [persistStop]);

  async function loadEarlierMessages() {
    if (!historyCursor || isLoadingEarlier || isBusy) {
      return;
    }

    setIsLoadingEarlier(true);

    try {
      const response = await fetch(
        `/api/meetings/${meetingId}/chat?limit=50&before=${encodeURIComponent(historyCursor)}`,
        { cache: "no-store" },
      );

      if (!response.ok) {
        const metadata = await readFailureMetadata(response);

        if (response.status === 429) {
          setRetryAfterSeconds(metadata.retryAfterSeconds);
        }
        setError(HISTORY_ERROR_MESSAGE);
        return;
      }

      const page = await readThreadPage(response);
      setError(null);
      setHasEarlierMessages(page.hasMore);
      setHistoryCursor(page.nextCursor);
      setMessages((current) => mergeMessages(page.messages, current));
    } catch {
      setError(HISTORY_ERROR_MESSAGE);
    } finally {
      setIsLoadingEarlier(false);
    }
  }

  function stopStreaming() {
    const activeRequest = activeRequestRef.current;

    if (!activeRequest) {
      return;
    }

    activeRequest.controller.abort();
    setMessages((current) =>
      current.map((message) =>
        message.id === activeRequest.assistantMessageId ||
        message.id === activeRequest.serverAssistantMessageId
          ? { ...message, error: "aborted", status: "aborted" }
          : message,
      ),
    );

    if (activeRequest.serverAssistantMessageId) {
      void persistStop(activeRequest.serverAssistantMessageId);
    }

    activeRequestRef.current = null;
    setIsStreaming(false);
  }

  async function sendPrompt(prompt?: string) {
    const content = (prompt ?? draft).trim();

    if (
      !content ||
      !hasMeetingRecord ||
      isBusy ||
      retryAfterSeconds > 0
    ) {
      return;
    }

    const createdAt = new Date().toISOString();
    const userMessageId = createLocalMessageId("user");
    const assistantMessageId = createLocalMessageId("assistant");
    const userMessage: ChatMessage = {
      content,
      createdAt,
      error: null,
      id: userMessageId,
      role: "user",
      status: "complete",
    };
    const assistantMessage: ChatMessage = {
      content: "",
      createdAt,
      error: null,
      id: assistantMessageId,
      role: "assistant",
      status: "streaming",
    };
    const abortController = new AbortController();
    const activeRequest: ActiveChatRequest = {
      assistantMessageId,
      controller: abortController,
      serverAssistantMessageId: null,
      userMessageId,
    };

    activeRequestRef.current = activeRequest;
    setDraft("");
    setError(null);
    setIsCollapsed(false);
    setIsStreaming(true);
    setMessages((current) => [...current, userMessage, assistantMessage]);

    let streamAssistantMessageId = assistantMessageId;

    try {
      const response = await fetch(`/api/meetings/${meetingId}/chat`, {
        body: JSON.stringify({ message: content }),
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        method: "POST",
        signal: abortController.signal,
      });

      if (!response.ok) {
        const metadata = await readFailureMetadata(response);
        const isRateLimited = response.status === 429;

        if (isRateLimited) {
          setRetryAfterSeconds(metadata.retryAfterSeconds);
          setError(RATE_LIMIT_MESSAGE);
        } else {
          setError(FAILED_RESPONSE_MESSAGE);
        }
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantMessageId
              ? {
                  ...message,
                  error: isRateLimited ? "rate_limited" : "request_failed",
                  status: "failed",
                }
              : message,
          ),
        );
        return;
      }

      if (!response.body) {
        throw new Error("Missing response body");
      }

      const serverAssistantMessageId = response.headers.get(
        "X-Meeting-Chat-Assistant-Message-Id",
      );
      const serverUserMessageId = response.headers.get(
        "X-Meeting-Chat-User-Message-Id",
      );

      if (!serverAssistantMessageId || !serverUserMessageId) {
        throw new Error("Missing persisted message identifiers");
      }

      streamAssistantMessageId = serverAssistantMessageId;
      activeRequest.assistantMessageId = serverAssistantMessageId;
      activeRequest.serverAssistantMessageId = serverAssistantMessageId;
      activeRequest.userMessageId = serverUserMessageId;
      setMessages((current) =>
        current.map((message) => {
          if (message.id === assistantMessageId) {
            return { ...message, id: serverAssistantMessageId };
          }

          if (message.id === userMessageId) {
            return { ...message, id: serverUserMessageId };
          }

          return message;
        }),
      );

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });

        if (!chunk) {
          continue;
        }

        setMessages((current) =>
          current.map((message) =>
            message.id === streamAssistantMessageId
              ? { ...message, content: `${message.content}${chunk}` }
              : message,
          ),
        );
      }

      if (!abortController.signal.aborted) {
        setMessages((current) =>
          current.map((message) =>
            message.id === streamAssistantMessageId
              ? { ...message, error: null, status: "complete" }
              : message,
          ),
        );
      }
    } catch {
      if (!abortController.signal.aborted) {
        setError(FAILED_RESPONSE_MESSAGE);
        setMessages((current) =>
          current.map((message) =>
            message.id === streamAssistantMessageId || message.id === assistantMessageId
              ? { ...message, error: "request_failed", status: "failed" }
              : message,
          ),
        );
      }
    } finally {
      if (activeRequestRef.current?.controller === abortController) {
        activeRequestRef.current = null;
      }
      setIsStreaming(false);
    }
  }

  function retryAssistantMessage(messageId: string) {
    const prompt = previousUserPrompt(messages, messageId);

    if (prompt) {
      void sendPrompt(prompt);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendPrompt();
  }

  function handleDraftKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    event.preventDefault();
    void sendPrompt();
  }

  const sendDisabled =
    !isStreaming &&
    (!draft.trim() || !hasMeetingRecord || isLoadingHistory || retryAfterSeconds > 0);

  return (
    <section data-testid="meeting-chat-panel" style={panelStyle}>
      <div
        style={{
          alignItems: "center",
          borderBottom: isCollapsed ? "none" : "1px solid var(--line)",
          display: "flex",
          gap: "10px",
          padding: "14px 16px",
        }}
      >
        <span
          style={{
            background: "var(--teal-soft)",
            borderRadius: "var(--r-sm)",
            color: "var(--teal)",
            display: "grid",
            flexShrink: 0,
            height: "30px",
            placeItems: "center",
            width: "30px",
          }}
        >
          <MessageCircle size={16} />
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ fontSize: "14px", fontWeight: 700 }}>Ask this meeting</h2>
          <p
            style={{
              color: "var(--fg3)",
              fontSize: "11.5px",
              lineHeight: 1.4,
              marginTop: "2px",
            }}
          >
            {sourceLabel}
          </p>
        </div>
        <button
          aria-expanded={!isCollapsed}
          aria-label={isCollapsed ? "Expand meeting chat" : "Collapse meeting chat"}
          className="portal-chat-collapse-button"
          onClick={() => setIsCollapsed((current) => !current)}
          type="button"
        >
          {isCollapsed ? "Open" : "Hide"}
          {isCollapsed ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
        </button>
      </div>

      {isCollapsed ? null : (
        <>
          <div
            aria-live="polite"
            style={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              gap: "12px",
              minHeight: 0,
              overflowY: "auto",
              padding: "14px 16px",
            }}
          >
            {hasEarlierMessages ? (
              <button
                className="portal-chat-history-button"
                disabled={isLoadingEarlier || isBusy || retryAfterSeconds > 0}
                onClick={() => void loadEarlierMessages()}
                type="button"
              >
                {isLoadingEarlier ? "Loading earlier messages…" : "Load earlier messages"}
              </button>
            ) : null}

            {isLoadingHistory ? (
              <p className="portal-chat-empty-state">Loading conversation…</p>
            ) : messages.length === 0 ? (
              hasMeetingRecord ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "11px" }}>
                  <p style={{ color: "var(--fg2)", fontSize: "12.5px", lineHeight: 1.55 }}>
                    Ask about decisions, follow-ups, pricing, risks, or anything grounded in
                    this meeting.
                  </p>
                  <div style={{ display: "grid", gap: "8px" }}>
                    {suggestions.map(({ icon: Icon, label, prompt }) => (
                      <button
                        className="portal-chat-suggestion"
                        disabled={isBusy || retryAfterSeconds > 0}
                        key={label}
                        onClick={() => void sendPrompt(prompt)}
                        type="button"
                      >
                        <Icon size={15} stroke="var(--fg3)" />
                        <span style={{ minWidth: 0 }}>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="portal-chat-empty-state">
                  No meeting record yet. Once a transcript or notes are available, you can
                  ask questions here.
                </p>
              )
            ) : (
              messages.map((message) => {
                const isUser = message.role === "user";
                const isRetryable =
                  !isUser &&
                  (message.status === "aborted" || message.status === "failed");

                return (
                  <div
                    key={message.id}
                    style={{
                      alignSelf: isUser ? "flex-end" : "stretch",
                      display: "flex",
                      flexDirection: isUser ? "row-reverse" : "row",
                      gap: "8px",
                      maxWidth: isUser ? "92%" : "100%",
                    }}
                  >
                    <span
                      style={{
                        background: isUser ? "var(--teal)" : "var(--s2)",
                        borderRadius: "50%",
                        color: isUser ? "var(--teal-on)" : "var(--fg2)",
                        display: "grid",
                        flexShrink: 0,
                        height: "24px",
                        placeItems: "center",
                        width: "24px",
                      }}
                    >
                      {isUser ? <UserRound size={13} /> : <Bot size={13} />}
                    </span>
                    <div
                      style={{
                        background: isUser ? "var(--teal)" : "var(--s1)",
                        border: isUser ? "none" : "1px solid var(--line)",
                        borderRadius: isUser
                          ? "var(--r-md) var(--r-sm) var(--r-md) var(--r-md)"
                          : "var(--r-sm) var(--r-md) var(--r-md) var(--r-md)",
                        color: isUser ? "var(--teal-on)" : "var(--fg2)",
                        fontSize: "12.5px",
                        lineHeight: 1.55,
                        minHeight: "32px",
                        minWidth: 0,
                        padding: "8px 10px",
                        width: isUser ? "auto" : "100%",
                      }}
                    >
                      {message.content ? (
                        isUser ? (
                          <p style={{ whiteSpace: "pre-wrap" }}>{message.content}</p>
                        ) : (
                          <MessageMarkdown
                            onEvidenceSelect={onEvidenceSelect}
                            validSegmentIndexes={validSegmentIndexes}
                          >
                            {message.content}
                          </MessageMarkdown>
                        )
                      ) : message.status === "streaming" ? (
                        <span style={{ color: "var(--fg3)" }}>Thinking…</span>
                      ) : message.status === "aborted" ? (
                        <span style={{ color: "var(--fg3)" }}>
                          Stopped before a response was generated.
                        </span>
                      ) : (
                        <span style={{ color: "var(--danger)" }}>
                          {FAILED_RESPONSE_MESSAGE}
                        </span>
                      )}

                      {!isUser && message.status === "aborted" ? (
                        <p className="portal-chat-turn-status">Stopped</p>
                      ) : null}
                      {!isUser && message.status === "failed" && message.content ? (
                        <p className="portal-chat-turn-status">
                          {FAILED_RESPONSE_MESSAGE}
                        </p>
                      ) : null}
                      {isRetryable ? (
                        <button
                          className="portal-chat-retry-button"
                          disabled={isBusy || retryAfterSeconds > 0}
                          onClick={() => retryAssistantMessage(message.id)}
                          type="button"
                        >
                          <RotateCcw size={14} />
                          {retryAfterSeconds > 0
                            ? `Retry in ${retryAfterSeconds}s`
                            : "Retry"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {error ? (
            <div
              aria-live="polite"
              role="status"
              style={{
                alignItems: "flex-start",
                background: "var(--danger-soft)",
                borderTop: "1px solid #f2b8b8",
                color: "var(--danger)",
                display: "flex",
                fontSize: "12px",
                gap: "8px",
                lineHeight: 1.45,
                padding: "10px 16px",
              }}
            >
              <AlertCircle size={14} style={{ flexShrink: 0, marginTop: "1px" }} />
              <span>
                {retryAfterSeconds > 0
                  ? `${error} Retry in ${retryAfterSeconds}s.`
                  : error}
              </span>
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit}
            style={{
              borderTop: "1px solid var(--line)",
              display: "flex",
              gap: "8px",
              padding: "12px",
            }}
          >
            <textarea
              aria-label="Ask this meeting"
              disabled={!hasMeetingRecord || isLoadingHistory || isStreaming}
              onChange={(event) => setDraft(event.currentTarget.value)}
              onKeyDown={handleDraftKeyDown}
              placeholder={
                hasMeetingRecord
                  ? "Ask about this meeting"
                  : "Meeting record not available yet"
              }
              rows={2}
              style={{
                background: "var(--s1)",
                border: "1px solid var(--line2)",
                borderRadius: "var(--r-md)",
                color: "var(--fg)",
                flex: 1,
                font: "inherit",
                fontSize: "13px",
                lineHeight: 1.45,
                minHeight: "44px",
                outline: "none",
                padding: "9px 10px",
                resize: "vertical",
              }}
              value={draft}
            />
            <button
              aria-label={isStreaming ? "Stop response" : "Send message"}
              className="portal-chat-send-button"
              disabled={sendDisabled}
              onClick={isStreaming ? stopStreaming : undefined}
              style={{
                alignSelf: "flex-end",
                background: isStreaming ? "var(--s2)" : "var(--teal)",
                color: isStreaming ? "var(--fg2)" : "var(--teal-on)",
                cursor: sendDisabled ? "not-allowed" : "pointer",
                opacity: sendDisabled ? 0.58 : 1,
              }}
              type={isStreaming ? "button" : "submit"}
            >
              {isStreaming ? <Square size={15} /> : <Send size={16} />}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
