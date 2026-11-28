"use client";

import { ExternalLink, LoaderCircle, Paperclip, RefreshCw, Send } from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  MeetingAgentStopButton,
  MeetingAgentSuggestionMenu,
  meetingAgentNotice,
  useMeetingAgentRuns,
} from "@/components/meeting-agent/meeting-agent-ui";
import { MessagingMessageContent } from "@/components/messaging-message-content";
import { ChatSpaceScope } from "@/components/spaces/entry-points";
import type { MeetingAgentAskResult } from "@/lib/meeting-agent/contracts";
import { insertMeetingAgentToken, meetingAgentSuggestionAt } from "@/lib/meeting-agent/trigger";
import type {
  MessagingMessageDto,
  MessagingMessagePageDto,
  MessagingRoomEventDto,
} from "@/lib/messaging/contracts";
import {
  MESSAGING_MAX_UPLOAD_BYTES,
  MESSAGING_UPLOAD_ACCEPT,
} from "@/lib/messaging/files";

type RoomResolutionState = "loading" | "ready" | "unavailable";

interface MessagingEnvelope<T> {
  data?: T;
  error?: string;
  message?: string;
  ok?: boolean;
}

interface UploadState {
  fileName: string;
  percent: number;
}

class MeetingChatUploadRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "MeetingChatUploadRequestError";
    this.status = status;
  }
}

function messageForResponse(payload: MessagingEnvelope<unknown>, fallback: string) {
  return payload.message?.trim() || fallback;
}

async function readJson<T>(response: Response, fallback: string): Promise<T> {
  const payload = (await response.json().catch(() => ({}))) as MessagingEnvelope<T>;
  if (!response.ok) {
    throw new Error(messageForResponse(payload, fallback));
  }
  if (!payload.data) {
    throw new Error(fallback);
  }
  return payload.data;
}

function uploadMeetingChatFile(
  meetingId: string,
  body: FormData,
  onProgress: (percent: number) => void,
) {
  return new Promise<MessagingMessageDto>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open(
      "POST",
      `/api/meetings/${encodeURIComponent(meetingId)}/chat/uploads`,
    );
    request.responseType = "json";
    request.timeout = 120_000;
    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    });
    request.addEventListener("load", () => {
      const payload = request.response as MessagingEnvelope<{
        message: MessagingMessageDto;
      }> | null;
      if (
        request.status >= 200 &&
        request.status < 300 &&
        payload?.ok &&
        payload.data?.message
      ) {
        onProgress(100);
        resolve(payload.data.message);
        return;
      }
      reject(
        new MeetingChatUploadRequestError(
          payload?.message ?? "The file could not be uploaded.",
          request.status,
        ),
      );
    });
    request.addEventListener("error", () => {
      reject(new MeetingChatUploadRequestError("The file could not be uploaded.", 0));
    });
    request.addEventListener("timeout", () => {
      reject(new MeetingChatUploadRequestError("The upload timed out.", 0));
    });
    request.send(body);
  });
}

function mergeMessages(
  current: readonly MessagingMessageDto[],
  updates: readonly MessagingMessageDto[],
) {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of updates) byId.set(message.id, message);
  return [...byId.values()].sort(
    (left, right) => left.sentAt.localeCompare(right.sentAt) || left.id.localeCompare(right.id),
  );
}

function formatMessageTime(sentAt: string) {
  const value = new Date(sentAt);
  if (!Number.isFinite(value.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

const panelStyle = {
  display: "flex",
  flex: 1,
  flexDirection: "column" as const,
  gap: "12px",
  minHeight: 0,
  padding: "14px",
};

const mutedTextStyle = {
  color: "var(--fg3)",
  fontSize: "12px",
  lineHeight: 1.5,
  margin: 0,
};

/** Compact companion to the durable /chat meeting conversation. */
export function MeetingParticipantChatPanel({ meetingId }: { meetingId: string }) {
  const [resolutionAttempt, setResolutionAttempt] = useState(0);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [selfRcUserId, setSelfRcUserId] = useState<string | null>(null);
  /** Link guests and invite sessions use the meeting-scoped chat API and poll. */
  const [scoped, setScoped] = useState(false);
  const messagesEndpoint = scoped
    ? `/api/meetings/${encodeURIComponent(meetingId)}/room/messages`
    : roomId
      ? `/api/messaging/rooms/${encodeURIComponent(roomId)}/messages`
      : null;
  const [resolutionState, setResolutionState] = useState<RoomResolutionState>("loading");
  const [resolutionError, setResolutionError] = useState("");
  const [messages, setMessages] = useState<MessagingMessageDto[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historyAttempt, setHistoryAttempt] = useState(0);
  const [streamError, setStreamError] = useState("");
  const [streamAttempt, setStreamAttempt] = useState(0);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [agentNote, setAgentNote] = useState("");
  const [caret, setCaret] = useState(0);
  const [suggestionDismissed, setSuggestionDismissed] = useState(false);
  const draftRef = useRef<HTMLTextAreaElement>(null);
  const agentRuns = useMeetingAgentRuns();
  // "@agent" / "/agent" asks OpenMeet AI; offer it while it is being typed.
  const agentSuggestion = suggestionDismissed ? null : meetingAgentSuggestionAt(draft, caret);
  const [uploadError, setUploadError] = useState("");
  const [uploadState, setUploadState] = useState<UploadState | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const messageScrollRef = useRef<HTMLDivElement>(null);

  // Normal-chat behavior: keep the view pinned to the latest message unless
  // the reader has intentionally scrolled up into history.
  useEffect(() => {
    const container = messageScrollRef.current;
    if (!container) return;
    const nearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 160;
    if (nearBottom) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setRoomId(null);
    setMessages([]);
    setHistoryError("");
    setStreamError("");
    setUploadError("");
    setUploadState(null);
    setResolutionState("loading");
    setResolutionError("");

    void (async () => {
      try {
        const response = await fetch(
          `/api/meetings/${encodeURIComponent(meetingId)}/room`,
          {
            cache: "no-store",
            method: "POST",
            signal: controller.signal,
          },
        );
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
          roomId?: string;
          scoped?: boolean;
          selfRcUserId?: string;
        };
        if (!response.ok || !payload.roomId) {
          const fallback = response.status === 403
            ? "Full portal access is required."
            : response.status === 404
              ? "Meeting chat is not available."
              : "Meeting chat could not be opened right now.";
          throw new Error(
            payload.error === "Full portal access is required."
              ? payload.error
              : fallback,
          );
        }
        if (!active) return;
        setScoped(payload.scoped === true);
        setRoomId(payload.roomId);
        setSelfRcUserId(payload.selfRcUserId ?? null);
        setResolutionState("ready");
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        setResolutionState("unavailable");
        setResolutionError(
          error instanceof Error ? error.message : "Meeting chat could not be opened right now.",
        );
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [meetingId, resolutionAttempt]);

  useEffect(() => {
    if (!roomId) return;
    const controller = new AbortController();
    let active = true;
    setHistoryLoading(true);
    setHistoryError("");

    void (async () => {
      try {
        const page = await readJson<MessagingMessagePageDto>(
          await fetch(`${messagesEndpoint}?count=50`, {
            cache: "no-store",
            signal: controller.signal,
          }),
          "Recent messages could not be loaded.",
        );
        if (!active) return;
        // Rocket.Chat history is newest-first. The adapter currently normalizes
        // it already, so sort defensively to keep the compact panel chronological.
        setMessages((current) => mergeMessages(current, [...page.messages].reverse()));
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        setHistoryError(
          error instanceof Error ? error.message : "Recent messages could not be loaded.",
        );
      } finally {
        if (active) setHistoryLoading(false);
      }
    })();

    return () => {
      active = false;
      controller.abort();
    };
  }, [historyAttempt, messagesEndpoint, roomId]);

  // Scoped sessions have no realtime stream; poll the last messages instead.
  useEffect(() => {
    if (!roomId || !scoped || !messagesEndpoint) return;
    let active = true;
    const interval = window.setInterval(() => {
      void (async () => {
        try {
          const page = await readJson<MessagingMessagePageDto>(
            await fetch(`${messagesEndpoint}?count=30`, { cache: "no-store" }),
            "Recent messages could not be loaded.",
          );
          if (active) setMessages((current) => mergeMessages(current, [...page.messages].reverse()));
        } catch {
          // The next poll retries; leaving the call ends access anyway.
        }
      })();
    }, 3000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [messagesEndpoint, roomId, scoped]);

  useEffect(() => {
    if (!roomId || scoped) return;
    const source = new EventSource(
      `/api/messaging/rooms/${encodeURIComponent(roomId)}/events`,
    );
    const onRoomEvent = (event: Event) => {
      try {
        const roomEvent = JSON.parse(
          (event as MessageEvent<string>).data,
        ) as MessagingRoomEventDto;
        if (roomEvent.type === "message.deleted") {
          setMessages((current) =>
            current.filter((message) => message.id !== roomEvent.messageId),
          );
          return;
        }
        if (
          roomEvent.type === "message.created" ||
          roomEvent.type === "message.updated"
        ) {
          setMessages((current) => mergeMessages(current, [roomEvent.message]));
        }
      } catch {
        // EventSource reconnects by itself; malformed upstream data is non-fatal.
      }
    };
    const onReady = () => setStreamError("");
    const onUpstreamError = (event: Event) => {
      try {
        const payload = JSON.parse((event as MessageEvent<string>).data) as { message?: string };
        setStreamError(payload.message?.trim() || "Live updates paused. Retry to reconnect.");
      } catch {
        setStreamError("Live updates paused. Retry to reconnect.");
      }
    };
    const onError = () => {
      setStreamError("Live updates paused. Retry to reconnect.");
    };

    source.addEventListener("message", onRoomEvent);
    source.addEventListener("ready", onReady);
    source.addEventListener("upstream-error", onUpstreamError);
    source.addEventListener("error", onError);
    return () => {
      source.close();
    };
  }, [roomId, scoped, streamAttempt]);

  // Membership events (people added to or leaving the chat as they join and
  // leave the call, role changes) are noise here; the call shows who joined.
  const chatMessages = useMemo(
    () => messages.filter((message) => !message.system),
    [messages],
  );

  const messagesHref = useMemo(
    () => (roomId ? `/chat?room=${encodeURIComponent(roomId)}` : "/chat"),
    [roomId],
  );

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!roomId || !text || text.length > 5_000 || sending) return;

    setSending(true);
    setSendError("");
    setAgentNote("");
    setUploadError("");
    try {
      const result = await readJson<{ agent?: MeetingAgentAskResult; message: MessagingMessageDto }>(
        await fetch(messagesEndpoint ?? "", {
          body: JSON.stringify({ text }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        }),
        "Message could not be sent.",
      );
      setMessages((current) => mergeMessages(current, [result.message]));
      setDraft("");
      agentRuns.track(result.agent);
      setAgentNote(meetingAgentNotice(result.agent));
    } catch (error) {
      setSendError(error instanceof Error ? error.message : "Message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  function chooseAgentSuggestion() {
    if (!agentSuggestion) return;
    const next = insertMeetingAgentToken(draft, agentSuggestion);
    setDraft(next.text);
    setCaret(next.caret);
    window.requestAnimationFrame(() => {
      const input = draftRef.current;
      // Fast typists may already have kept typing; never pull the caret back.
      if (!input || input.value !== next.text) return;
      input.focus();
      input.setSelectionRange(next.caret, next.caret);
    });
  }

  function uploadErrorMessage(error: unknown) {
    if (error instanceof MeetingChatUploadRequestError) {
      if (error.status === 413) return "Files must be 25 MB or smaller.";
      if (error.status === 415) return "That file type is not supported.";
      if (error.status === 429) return "Too many uploads. Wait a moment and try again.";
      return error.message || "The file could not be uploaded.";
    }
    return error instanceof Error ? error.message : "The file could not be uploaded.";
  }

  async function uploadFile(file: File) {
    if (!roomId || sending || uploadState) return;
    if (file.size > MESSAGING_MAX_UPLOAD_BYTES) {
      setUploadError("Files must be 25 MB or smaller.");
      return;
    }

    const text = draft.trim();
    const body = new FormData();
    body.set("file", file, file.name || "file");
    if (text) body.set("text", text);

    setSendError("");
    setUploadError("");
    setUploadState({ fileName: file.name || "file", percent: 0 });
    try {
      const message = await uploadMeetingChatFile(
        meetingId,
        body,
        (percent) =>
          setUploadState((current) =>
            current ? { ...current, percent } : current,
          ),
      );
      setMessages((current) => mergeMessages(current, [message]));
      setDraft((current) => (current === text ? "" : current));
    } catch (error) {
      setUploadError(uploadErrorMessage(error));
    } finally {
      setUploadState(null);
    }
  }

  function chooseUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void uploadFile(file);
  }

  if (resolutionState === "loading") {
    return (
      <section aria-busy="true" aria-label="Meeting chat" style={panelStyle}>
        {/* The side panel already titles this "Meeting chat". */}
        <strong className="sr-only">Meeting chat</strong>
        <p style={mutedTextStyle}>Opening this meeting&apos;s persistent conversation…</p>
      </section>
    );
  }

  if (resolutionState === "unavailable") {
    return (
      <section aria-labelledby="meeting-chat-title" style={panelStyle}>
        <strong className="sr-only" id="meeting-chat-title">Meeting chat</strong>
        <p aria-live="polite" role="status" style={mutedTextStyle}>
          {resolutionError}
        </p>
        <button
          className="portal-chat-retry-button"
          onClick={() => setResolutionAttempt((current) => current + 1)}
          type="button"
        >
          <RefreshCw aria-hidden="true" size={15} />
          Retry
        </button>
      </section>
    );
  }

  return (
    <section aria-labelledby="meeting-chat-title" style={panelStyle}>
      <header className="portal-meeting-chat-header" style={{ justifyContent: "flex-end" }}>
        <strong className="sr-only" id="meeting-chat-title">Meeting chat</strong>
        {scoped ? null : (
        <a
          aria-label="Open this meeting chat in Chat"
          className="portal-meeting-chat-open-link"
          href={messagesHref}
          title="This conversation stays available in Chat after the call."
        >
          <ExternalLink aria-hidden="true" size={14} />
          Open in Chat
        </a>
        )}
      </header>

      {streamError ? (
        <div role="status" style={{ alignItems: "center", color: "var(--warning)", display: "flex", fontSize: "12px", gap: "8px" }}>
          <span>{streamError}</span>
          <button
            className="portal-chat-retry-button"
            onClick={() => setStreamAttempt((current) => current + 1)}
            style={{ marginTop: 0, minHeight: "32px" }}
            type="button"
          >
            Retry live updates
          </button>
        </div>
      ) : null}

      <div
        aria-busy={historyLoading}
        aria-label="Meeting chat messages"
        className="portal-meeting-chat-scroll"
        ref={messageScrollRef}
      >
        {historyLoading ? (
          <p style={mutedTextStyle}>
            <LoaderCircle aria-hidden="true" size={14} style={{ marginRight: "6px", verticalAlign: "-2px" }} />
            Loading recent messages…
          </p>
        ) : null}
        {historyError ? (
          <div role="status">
            <p style={mutedTextStyle}>{historyError}</p>
            <button
              className="portal-chat-retry-button"
              onClick={() => setHistoryAttempt((current) => current + 1)}
              type="button"
            >
              Retry history
            </button>
          </div>
        ) : null}
        {!historyLoading && !historyError && chatMessages.length === 0 ? (
          <p className="portal-chat-empty-state">No messages yet. Start the meeting conversation.</p>
        ) : null}
        {chatMessages.map((message, index) => {
          const own = selfRcUserId !== null && message.sender.id === selfRcUserId;
          const previous = chatMessages[index - 1];
          const showSender = !own && (!previous || previous.sender.id !== message.sender.id);

          return (
            <article
              className="portal-meeting-chat-bubble"
              data-own={own ? "true" : "false"}
              key={message.id}
            >
              {showSender ? (
                <strong className="portal-meeting-chat-sender" dir="auto">
                  {message.sender.name}
                </strong>
              ) : null}
              <ChatSpaceScope enabled>
                <MessagingMessageContent message={message} />
              </ChatSpaceScope>
              {agentRuns.runs[message.id] ? (
                <MeetingAgentStopButton
                  onStop={() => void agentRuns.stop(message.id)}
                  stopping={agentRuns.runs[message.id].stopping}
                />
              ) : null}
              <time className="portal-meeting-chat-time" dateTime={message.sentAt}>
                {formatMessageTime(message.sentAt)}
              </time>
            </article>
          );
        })}
      </div>

      <form onSubmit={(event) => void sendMessage(event)} style={{ position: "relative" }}>
        <MeetingAgentSuggestionMenu onChoose={chooseAgentSuggestion} suggestion={agentSuggestion} />
        {uploadState ? (
          <div
            aria-live="polite"
            role="status"
            style={{ alignItems: "center", display: "flex", fontSize: "12px", gap: "8px", marginBottom: "8px" }}
          >
            <LoaderCircle aria-hidden="true" size={15} />
            <span>Uploading {uploadState.fileName}</span>
            <progress max={100} value={uploadState.percent} />
            <strong>{uploadState.percent}%</strong>
          </div>
        ) : null}
        <label className="sr-only" htmlFor="meeting-participant-chat-message">
          Send a message
        </label>
        <div style={{ alignItems: "end", display: "flex", gap: "8px" }}>
          <input
            accept={MESSAGING_UPLOAD_ACCEPT}
            hidden
            onChange={chooseUpload}
            ref={uploadInputRef}
            type="file"
          />
          {scoped ? null : (
          <button
            aria-label="Attach a file to meeting chat"
            className="portal-chat-retry-button"
            disabled={sending || Boolean(uploadState)}
            onClick={() => uploadInputRef.current?.click()}
            style={{ marginTop: 0, minHeight: "44px" }}
            title="Attach a file"
            type="button"
          >
            <Paperclip aria-hidden="true" size={18} />
          </button>
          )}
          <textarea
            aria-describedby="meeting-participant-chat-feedback"
            id="meeting-participant-chat-message"
            maxLength={5_000}
            onChange={(event) => {
              setDraft(event.target.value);
              setCaret(event.target.selectionStart ?? event.target.value.length);
              setSuggestionDismissed(false);
            }}
            onSelect={(event) => setCaret(event.currentTarget.selectionStart ?? 0)}
            onKeyDown={(event) => {
              if (agentSuggestion && (event.key === "Enter" || event.key === "Tab") && !event.shiftKey) {
                event.preventDefault();
                chooseAgentSuggestion();
                return;
              }
              if (agentSuggestion && event.key === "Escape") {
                event.preventDefault();
                setSuggestionDismissed(true);
                return;
              }
              // Enter sends, Shift+Enter adds a line, like every other chat box.
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Message everyone in this meeting"
            ref={draftRef}
            rows={2}
            style={{ background: "var(--card)", border: "1px solid var(--line2)", borderRadius: "var(--r-md)", flex: 1, font: "inherit", fontSize: "13px", minHeight: "44px", padding: "9px", resize: "vertical" }}
            value={draft}
          />
          <button
            aria-label="Send meeting chat message"
            className="portal-chat-send-button"
            disabled={sending || Boolean(uploadState) || !draft.trim() || draft.trim().length > 5_000}
            style={{ background: "var(--teal)", color: "var(--teal-on)" }}
            type="submit"
          >
            {sending ? <LoaderCircle aria-hidden="true" size={18} /> : <Send aria-hidden="true" size={18} />}
          </button>
        </div>
        <p id="meeting-participant-chat-feedback" aria-live="polite" role="status" style={{ ...mutedTextStyle, color: sendError || uploadError ? "var(--danger)" : "var(--fg3)", marginTop: "6px" }}>
          {uploadError || sendError || agentNote || (draft.trim().length > 5_000 ? "Messages must be 5,000 characters or fewer." : "")}
        </p>
      </form>
    </section>
  );
}
