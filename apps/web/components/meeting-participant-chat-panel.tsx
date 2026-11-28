"use client";

import { Avatar, ChatMessageRow, ChatUploadChip, FileTypeIcon } from "@openmeet/ui";
import { ExternalLink, LoaderCircle, RefreshCw } from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  MeetingAgentStopButton,
  MeetingAgentSuggestionMenu,
  MeetingAgentWorkingRow,
  meetingAgentNotice,
  OpenMeetAiAvatar,
  useMeetingAgentRuns,
} from "@/components/meeting-agent/meeting-agent-ui";
import { MessagingMessageContent } from "@/components/messaging-message-content";
import { FilePreviewProvider } from "@/components/messaging/file-preview/file-preview-provider";
import type { ComposerInputHandle } from "@/components/messaging/markdown-composer-input";
import { MessageComposer } from "@/components/messaging/message-composer";
import { ChatSpaceScope } from "@/components/spaces/entry-points";
import type { MeetingAgentAskResult } from "@/lib/meeting-agent/contracts";
import {
  insertMeetingAgentToken,
  MEETING_AGENT_DISPLAY_NAME,
  MEETING_AGENT_USERNAME,
  meetingAgentSuggestionAt,
  parseMeetingAgentTrigger,
} from "@/lib/meeting-agent/trigger";
import type {
  MessagingMessageDto,
  MessagingMessagePageDto,
  MessagingRoomEventDto,
} from "@/lib/messaging/contracts";
import {
  formatMessagingFileSize,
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
  size: number;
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

const timeFormat = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" });
const fullDateFormat = new Intl.DateTimeFormat("en", { dateStyle: "full", timeStyle: "short" });

function formatTime(sentAt: string) {
  const value = new Date(sentAt);
  return Number.isFinite(value.getTime()) ? timeFormat.format(value) : "";
}

/** Same as Chat: one person's messages within five minutes share a header. */
const GROUP_WINDOW_MS = 5 * 60_000;

function groupsWith(previous: MessagingMessageDto | undefined, message: MessagingMessageDto) {
  if (!previous || previous.sender.id !== message.sender.id) return false;
  const gap = Date.parse(message.sentAt) - Date.parse(previous.sentAt);
  return gap >= 0 && gap < GROUP_WINDOW_MS && previous.sentAt.slice(0, 10) === message.sentAt.slice(0, 10);
}

/** `@agent` reads as the name people know it by. */
const MENTION_NAMES = { [MEETING_AGENT_USERNAME]: MEETING_AGENT_DISPLAY_NAME };

// While someone here waits on OpenMeet AI, read the last messages this often,
// so the answer streams even if the live stream is down or buffered.
const AGENT_POLL_MS = 1_500;
const FALLBACK_POLL_MS = 3_000;

const ROW_CLASS = "px-3 sm:px-3";

/** Compact companion to the durable /chat meeting conversation. */
export function MeetingParticipantChatPanel({ meetingId }: { meetingId: string }) {
  return (
    <FilePreviewProvider>
      <MeetingParticipantChat meetingId={meetingId} />
    </FilePreviewProvider>
  );
}

function MeetingParticipantChat({ meetingId }: { meetingId: string }) {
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
  const draftRef = useRef<ComposerInputHandle>(null);
  const agentRuns = useMeetingAgentRuns();
  // "@agent" / "/agent" asks OpenMeet AI; offer it while it is being typed.
  const agentSuggestion = suggestionDismissed ? null : meetingAgentSuggestionAt(draft, caret);
  const [uploadError, setUploadError] = useState("");
  const [uploadState, setUploadState] = useState<UploadState | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const messageScrollRef = useRef<HTMLDivElement>(null);
  const messageIds = useMemo(() => new Set(messages.map((message) => message.id)), [messages]);
  const agentWorking = agentRuns.awaitingReply(messageIds);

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
  }, [messages, agentWorking]);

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

  // Scoped sessions have no realtime stream, and a stream can drop or sit
  // behind a buffering proxy: poll the last messages instead. While this
  // person waits on OpenMeet AI, poll faster so its answer and each edit show
  // as they are written. Polls merge by id, so edits replace the message.
  const agentActive = agentRuns.active;
  const pollMs = agentActive ? AGENT_POLL_MS : scoped || streamError ? FALLBACK_POLL_MS : null;
  useEffect(() => {
    if (!roomId || !messagesEndpoint || !pollMs) return;
    let active = true;
    const interval = window.setInterval(() => {
      void (async () => {
        try {
          const page = await readJson<MessagingMessagePageDto>(
            await fetch(`${messagesEndpoint}?count=${agentActive ? 10 : 30}`, { cache: "no-store" }),
            "Recent messages could not be loaded.",
          );
          if (active) setMessages((current) => mergeMessages(current, [...page.messages].reverse()));
        } catch {
          // The next poll retries; leaving the call ends access anyway.
        }
      })();
    }, pollMs);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [agentActive, messagesEndpoint, pollMs, roomId]);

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
        // Created and updated both carry the whole message: OpenMeet AI's
        // answer arrives as a placeholder and is then edited as it streams.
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

  async function sendMessage() {
    const text = draft.trim();
    if (!roomId || !text || text.length > 5_000 || sending) return;

    setSending(true);
    setSendError("");
    setAgentNote("");
    setUploadError("");
    // Show OpenMeet AI working the moment the question goes out.
    if (parseMeetingAgentTrigger(text)) agentRuns.begin();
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
      agentRuns.cancel();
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

  function composerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (agentSuggestion && (event.key === "Enter" || event.key === "Tab") && !event.shiftKey) {
      event.preventDefault();
      chooseAgentSuggestion();
      return;
    }
    if (agentSuggestion && event.key === "Escape") {
      event.preventDefault();
      setSuggestionDismissed(true);
    }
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
    setUploadState({ fileName: file.name || "file", percent: 0, size: file.size });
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

  if (resolutionState === "loading") {
    return (
      <section aria-busy="true" aria-label="Meeting chat" className="flex min-h-0 flex-1 flex-col p-3.5">
        {/* The side panel already titles this "Meeting chat". */}
        <strong className="sr-only">Meeting chat</strong>
        <p className="text-[13px] text-muted-foreground">Opening this meeting&apos;s chat…</p>
      </section>
    );
  }

  if (resolutionState === "unavailable") {
    return (
      <section aria-labelledby="meeting-chat-title" className="flex min-h-0 flex-1 flex-col gap-3 p-3.5">
        <strong className="sr-only" id="meeting-chat-title">Meeting chat</strong>
        <p aria-live="polite" className="text-[13px] text-muted-foreground" role="status">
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

  const feedback =
    uploadError ||
    sendError ||
    agentNote ||
    (draft.trim().length > 5_000 ? "Messages must be 5,000 characters or fewer." : "");

  return (
    <section aria-labelledby="meeting-chat-title" className="flex min-h-0 flex-1 flex-col">
      <header className="portal-meeting-chat-header px-3.5 pt-3" style={{ justifyContent: "flex-end" }}>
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
        <div className="flex items-center gap-2 px-3.5 pt-2 text-[12px] text-warning" role="status">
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
        data-testid="meeting-chat-messages"
        ref={messageScrollRef}
      >
        {historyLoading ? (
          <p className="flex items-center gap-1.5 px-3.5 text-[13px] text-muted-foreground">
            <LoaderCircle aria-hidden="true" className="animate-spin" size={14} />
            Loading recent messages…
          </p>
        ) : null}
        {historyError ? (
          <div className="px-3.5" role="status">
            <p className="text-[13px] text-muted-foreground">{historyError}</p>
            <button
              className="portal-chat-retry-button"
              onClick={() => setHistoryAttempt((current) => current + 1)}
              type="button"
            >
              Retry history
            </button>
          </div>
        ) : null}
        {!historyLoading && !historyError && chatMessages.length === 0 && !agentWorking ? (
          <p className="portal-chat-empty-state">No messages yet. Say hello to everyone in the call.</p>
        ) : null}
        {chatMessages.map((message, index) => {
          const own = selfRcUserId !== null && message.sender.id === selfRcUserId;
          const fromAgent = message.sender.username === MEETING_AGENT_USERNAME;
          const grouped = groupsWith(chatMessages[index - 1], message);
          const author = fromAgent ? MEETING_AGENT_DISPLAY_NAME : message.sender.name;
          const sent = new Date(message.sentAt);
          const run = agentRuns.runs[message.id];
          return (
            <Fragment key={message.id}>
              <ChatMessageRow
                author={grouped ? undefined : author}
                avatar={
                  grouped ? undefined : fromAgent ? (
                    <OpenMeetAiAvatar />
                  ) : (
                    <Avatar
                      alt={message.sender.name}
                      fallback={message.sender.name}
                      shape="rounded"
                      size="sm"
                      src={scoped ? undefined : `/api/profile/avatar/messaging/${encodeURIComponent(message.sender.id)}`}
                    />
                  )
                }
                className={ROW_CLASS}
                data-message-id={message.id}
                data-self={String(own)}
                gutterTime={formatTime(message.sentAt).replace(/\s?[AP]M$/iu, "")}
                meta={
                  fromAgent ? (
                    <span className="rounded bg-surface-2 px-1 text-[10px] font-semibold uppercase tracking-wide text-secondary-foreground">
                      AI
                    </span>
                  ) : undefined
                }
                time={formatTime(message.sentAt)}
                timeTitle={Number.isFinite(sent.getTime()) ? fullDateFormat.format(sent) : undefined}
              >
                <ChatSpaceScope enabled>
                  <MessagingMessageContent mentionNames={MENTION_NAMES} message={message} />
                </ChatSpaceScope>
                {run ? (
                  <MeetingAgentStopButton
                    onStop={() => void agentRuns.stop(message.id)}
                    stopping={run.stopping}
                  />
                ) : null}
              </ChatMessageRow>
            </Fragment>
          );
        })}
        {agentWorking ? <MeetingAgentWorkingRow className={ROW_CLASS} time={formatTime(new Date().toISOString())} /> : null}
      </div>

      <div className="shrink-0 px-3 pb-3">
        <div className="relative">
          <MeetingAgentSuggestionMenu onChoose={chooseAgentSuggestion} suggestion={agentSuggestion} />
        </div>
        <MessageComposer
          aria-describedby="meeting-participant-chat-feedback"
          attachDisabled={Boolean(uploadState)}
          busy={sending || Boolean(uploadState)}
          canSend={!uploadState && Boolean(draft.trim()) && draft.trim().length <= 5_000}
          dictation={!scoped}
          header={
            uploadState ? (
              <ChatUploadChip
                detail={`Uploading ${uploadState.percent}%`}
                icon={
                  <FileTypeIcon
                    className="size-7"
                    extension={uploadState.fileName.split(".").pop() || undefined}
                    size="sm"
                  />
                }
                name={uploadState.fileName}
                progress={uploadState.percent}
                title={formatMessagingFileSize(uploadState.size) ?? undefined}
              />
            ) : undefined
          }
          inputAria={{ role: "textbox" }}
          inputId="meeting-participant-chat-message"
          inputLabel="Send a message"
          inputRef={draftRef}
          maxHeightClassName="max-h-40"
          name="meetingChatMessage"
          onAttach={scoped ? undefined : () => uploadInputRef.current?.click()}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setDraft(value);
            setCaret(event.currentTarget.selectionStart ?? value.length);
            setSuggestionDismissed(false);
          }}
          onKeyDown={composerKeyDown}
          onSend={() => void sendMessage()}
          placeholder="Message everyone in this call"
          sendLabel="Send meeting chat message"
          toolsDisabled={sending}
          value={draft}
        >
          <input
            accept={MESSAGING_UPLOAD_ACCEPT}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void uploadFile(file);
            }}
            ref={uploadInputRef}
            tabIndex={-1}
            type="file"
          />
        </MessageComposer>
        <p
          aria-live="polite"
          className={`min-h-5 px-1 pt-1 text-[12px] ${sendError || uploadError ? "text-destructive" : "text-muted-foreground"}`}
          id="meeting-participant-chat-feedback"
          role="status"
        >
          {feedback}
        </p>
      </div>
    </section>
  );
}
