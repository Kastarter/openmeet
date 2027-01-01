"use client";

import { workspaceFetch } from "@/lib/workspaces/browser";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertCircle,
  ArrowDown,
  Check,
  Copy,
  Download,
  FilePlus2,
  Globe,
  ListChecks,
  Loader2,
  Mail,
  RotateCcw,
  ScrollText,
  Search,
  Sparkles,
} from "lucide-react";
import { AIInput, FileTypeIcon, cn, safeMarkdownUrl } from "@openmeet/ui";

import { DictationButton } from "@/components/voice/dictation-button";
import {
  FilePreviewProvider,
  useFilePreview,
} from "@/components/messaging/file-preview/file-preview-provider";
import {
  linkifyMeetingEvidenceMarkers,
  meetingEvidenceIndexFromHref,
} from "@/lib/meeting-evidence";
import {
  type MeetingAiCitation,
  type MeetingAiEvent,
  type MeetingAiFile,
  type MeetingAiParts,
  type MeetingAiStep,
} from "@/lib/meeting-ai/protocol";

type ChatRole = "assistant" | "user";
type ChatStatus = "aborted" | "complete" | "failed" | "streaming";

interface ChatMessage {
  content: string;
  createdAt: string;
  error: string | null;
  id: string;
  parts?: MeetingAiParts | null;
  role: ChatRole;
  status: ChatStatus;
}

interface MeetingChatPanelProps {
  className?: string;
  /** Transcript lines the host page can scroll to (the notes page). */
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

/** Fired after Meeting AI attaches a file, so the Files panel can show it. */
export const MEETING_ATTACHMENT_ADDED_EVENT = "openmeet:meeting-attachment-added";

const FAILED_RESPONSE_MESSAGE = "OpenMeet AI could not finish this answer. Please retry.";
const HISTORY_ERROR_MESSAGE =
  "Your meeting conversation could not be loaded. Please refresh and try again.";
const RATE_LIMIT_MESSAGE = "You have sent too many chat requests. Please wait before retrying.";
const STICK_TO_BOTTOM_PX = 96;

const suggestions = [
  { icon: Sparkles, label: "Summarize so far", prompt: "Summarize what we have discussed so far." },
  { icon: ListChecks, label: "Action items", prompt: "List the action items so far, with owners." },
  {
    icon: FilePlus2,
    label: "Write up as a doc",
    prompt: "Create a doc with a summary, decisions and action items so far.",
  },
  { icon: Mail, label: "Draft follow-up", prompt: "Draft a follow-up email to the participants." },
  { icon: Globe, label: "Research a topic", prompt: "Research " },
] as const;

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
    const body = (await response.json()) as { retryAfterSeconds?: unknown };

    if (typeof body.retryAfterSeconds === "number" && Number.isFinite(body.retryAfterSeconds)) {
      retryAfterSeconds = body.retryAfterSeconds;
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
  const body = (await response.json()) as {
    hasMore?: unknown;
    messages?: unknown;
    nextCursor?: unknown;
  };

  if (
    typeof body.hasMore !== "boolean" ||
    !Array.isArray(body.messages) ||
    !body.messages.every(isChatMessage) ||
    (body.nextCursor !== null && typeof body.nextCursor !== "string")
  ) {
    throw new Error("Invalid meeting chat response");
  }

  return {
    hasMore: body.hasMore,
    messages: body.messages.map(normalizeHydratedMessage),
    nextCursor: body.nextCursor ?? null,
  };
}

function mergeMessages(older: ChatMessage[], current: ChatMessage[]) {
  const ids = new Set(older.map((message) => message.id));
  return [...older, ...current.filter((message) => !ids.has(message.id))];
}

function previousUserPrompt(messages: ChatMessage[], assistantMessageId: string) {
  const assistantIndex = messages.findIndex((message) => message.id === assistantMessageId);

  for (let index = assistantIndex - 1; index >= 0; index -= 1) {
    if (messages[index]?.role === "user") {
      return messages[index].content;
    }
  }

  return null;
}

/** Applies one stream event to the assistant message's extras. */
function applyEvent(parts: MeetingAiParts | null | undefined, event: MeetingAiEvent): MeetingAiParts {
  const next: MeetingAiParts = { ...parts };
  switch (event.type) {
    case "step": {
      const steps = [...(next.steps ?? [])];
      const index = steps.findIndex((step) => step.id === event.step.id);
      if (index >= 0) steps[index] = event.step;
      else steps.push(event.step);
      next.steps = steps;
      break;
    }
    case "source":
      next.sources = [...(next.sources ?? []).filter((source) => source.url !== event.source.url), event.source];
      break;
    case "file":
      next.files = [...(next.files ?? []).filter((file) => file.id !== event.file.id), event.file];
      break;
    case "citations":
      next.citations = event.citations;
      break;
    default:
      break;
  }
  return next;
}

function formatSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes < 1) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileExtension(name: string) {
  return /\.([a-z0-9]{1,8})$/i.exec(name)?.[1]?.toLowerCase();
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function MessageMarkdown({
  children,
  onEvidenceSelect,
  streaming,
  validSegmentIndexes,
}: {
  children: string;
  onEvidenceSelect: (segmentIndex: number) => void;
  streaming: boolean;
  validSegmentIndexes: ReadonlySet<number>;
}) {
  const evidenceMarkdown = useMemo(
    () => linkifyMeetingEvidenceMarkers(children, validSegmentIndexes),
    [children, validSegmentIndexes],
  );
  const components = useMemo<Components>(
    () => ({
      a: ({ children: linkChildren, href }) => {
        const evidenceIndex = meetingEvidenceIndexFromHref(href);

        if (evidenceIndex !== null && validSegmentIndexes.has(evidenceIndex)) {
          return (
            <button
              aria-label={`Show transcript line S${evidenceIndex}`}
              className="relative mx-0.5 inline-flex h-[18px] min-w-[22px] -translate-y-px items-center justify-center rounded-md bg-muted px-1 align-middle font-mono text-[10.5px] font-semibold text-secondary-foreground transition-colors after:absolute after:-inset-2 hover:bg-primary/12 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => onEvidenceSelect(evidenceIndex)}
              type="button"
            >
              S{evidenceIndex}
            </button>
          );
        }

        const linkText = Array.isArray(linkChildren)
          ? linkChildren.filter((child) => typeof child === "string").join("")
          : typeof linkChildren === "string"
            ? linkChildren
            : "";
        if (/^S[1-9]\d*$/.test(linkText)) {
          return <span className="font-mono text-[11px] text-muted-foreground">[{linkText}]</span>;
        }

        const safe = href ? safeMarkdownUrl(href) : "";
        if (!safe) return <span>{linkChildren}</span>;
        const external = /^(https?:)?\/\//i.test(safe);
        return (
          <a
            className="font-medium text-primary underline decoration-primary/30 underline-offset-2 hover:decoration-primary"
            href={safe}
            {...(external ? { rel: "noopener noreferrer nofollow", target: "_blank" } : {})}
          >
            {linkChildren}
          </a>
        );
      },
      blockquote: ({ children: quote }) => (
        <blockquote className="my-2 border-s-2 border-border ps-3 text-secondary-foreground">{quote}</blockquote>
      ),
      code: ({ children: code, className }) =>
        /language-/.test(className ?? "") ? (
          <code className={cn("font-mono", className)}>{code}</code>
        ) : (
          <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.88em]">{code}</code>
        ),
      h1: ({ children: heading }) => <h3 className="mt-4 mb-1.5 text-[15px] font-semibold first:mt-0">{heading}</h3>,
      h2: ({ children: heading }) => <h4 className="mt-4 mb-1.5 text-sm font-semibold first:mt-0">{heading}</h4>,
      h3: ({ children: heading }) => <h5 className="mt-3 mb-1 text-sm font-semibold first:mt-0">{heading}</h5>,
      h4: ({ children: heading }) => <h6 className="mt-3 mb-1 text-sm font-semibold first:mt-0">{heading}</h6>,
      hr: () => <hr className="my-3 border-border" />,
      img: ({ alt }) => <span>{alt ?? ""}</span>,
      li: ({ children: item }) => <li className="ps-0.5 marker:text-muted-foreground">{item}</li>,
      ol: ({ children: list }) => <ol className="my-2 list-decimal space-y-1 ps-5">{list}</ol>,
      p: ({ children: paragraph }) => <p className="my-2 first:mt-0 last:mb-0">{paragraph}</p>,
      pre: ({ children: block }) => (
        <pre className="my-2 overflow-x-auto rounded-lg bg-muted p-3 text-[12.5px] leading-5">{block}</pre>
      ),
      strong: ({ children: strong }) => <strong className="font-semibold text-foreground">{strong}</strong>,
      table: ({ children: table }) => (
        <div className="my-2 overflow-x-auto rounded-lg border border-border">
          <table className="w-full border-collapse text-[13px]">{table}</table>
        </div>
      ),
      td: ({ children: cell }) => <td className="border-t border-border px-2.5 py-1.5 align-top">{cell}</td>,
      th: ({ children: cell }) => (
        <th className="bg-muted/60 px-2.5 py-1.5 text-start font-semibold">{cell}</th>
      ),
      ul: ({ children: list }) => <ul className="my-2 list-disc space-y-1 ps-5">{list}</ul>,
    }),
    [onEvidenceSelect, validSegmentIndexes],
  );

  return (
    <div
      className={cn(
        "min-w-0 break-words text-sm leading-6 text-foreground",
        streaming && "[&>*:last-child]:after:ms-0.5 [&>*:last-child]:after:inline-block [&>*:last-child]:after:h-3.5 [&>*:last-child]:after:w-1.5 [&>*:last-child]:after:animate-pulse [&>*:last-child]:after:rounded-sm [&>*:last-child]:after:bg-foreground/50 [&>*:last-child]:after:align-[-2px] [&>*:last-child]:after:content-['']",
      )}
      data-slot="meeting-ai-markdown"
    >
      <ReactMarkdown components={components} remarkPlugins={[remarkGfm]} skipHtml urlTransform={safeMarkdownUrl}>
        {evidenceMarkdown}
      </ReactMarkdown>
    </div>
  );
}

function StepIcon({ step }: { step: MeetingAiStep }) {
  if (step.status === "running") {
    return <Loader2 aria-hidden className="size-3.5 animate-spin text-primary motion-reduce:animate-none" />;
  }
  if (step.status === "error") {
    return <AlertCircle aria-hidden className="size-3.5 text-destructive" />;
  }
  const Icon = step.kind === "search" ? Search : step.kind === "read" ? Globe : FilePlus2;
  return <Icon aria-hidden className="size-3.5 text-muted-foreground" />;
}

function ToolSteps({ steps }: { steps: MeetingAiStep[] }) {
  if (!steps.length) return null;
  return (
    <ol aria-label="Steps" className="mb-2 flex flex-col gap-1">
      {steps.map((step) => (
        <li
          className="flex min-w-0 items-center gap-2 text-[12.5px] leading-5 text-secondary-foreground"
          data-status={step.status}
          key={step.id}
        >
          <span className="flex size-4 shrink-0 items-center justify-center">
            <StepIcon step={step} />
          </span>
          <span className={cn("min-w-0 truncate", step.status === "running" && "text-foreground")}>
            {step.label}
            {step.status === "running" ? "…" : null}
          </span>
          {step.detail ? <span className="shrink-0 text-muted-foreground">· {step.detail}</span> : null}
        </li>
      ))}
    </ol>
  );
}

function FileCard({ file }: { file: MeetingAiFile }) {
  const { openFile } = useFilePreview();
  const open = () =>
    openFile({ name: file.filename, size: file.sizeBytes, type: file.contentType, url: file.url });
  return (
    <div className="group/file flex min-w-0 items-center gap-1 rounded-xl border border-border bg-background p-1.5 pe-1 transition-colors hover:border-ring/50">
      <button
        aria-label={`Open ${file.filename}`}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-1.5 text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={open}
        type="button"
      >
        <FileTypeIcon extension={fileExtension(file.filename)} size="sm" variant="accent" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-foreground">{file.filename}</span>
          <span className="block text-xs text-muted-foreground">
            Added to meeting files{formatSize(file.sizeBytes) ? ` · ${formatSize(file.sizeBytes)}` : ""}
          </span>
        </span>
      </button>
      <a
        aria-label={`Download ${file.filename}`}
        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        download={file.filename}
        href={file.url}
        title="Download"
      >
        <Download aria-hidden className="size-4" />
      </a>
    </div>
  );
}

function CitationList({
  citations,
  highlighted,
}: {
  citations: MeetingAiCitation[];
  highlighted: number | null;
}) {
  const refs = useRef(new Map<number, HTMLLIElement>());
  useEffect(() => {
    if (highlighted === null) return;
    refs.current.get(highlighted)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [highlighted]);
  return (
    <ol
      aria-label="Transcript lines cited"
      className="mt-2 flex flex-col gap-1 rounded-xl border border-border bg-muted/40 p-1.5"
    >
      {citations.map((citation) => (
        <li
          className={cn(
            "scroll-my-16 rounded-lg px-2.5 py-1.5 text-[12.5px] leading-5 transition-colors duration-300",
            highlighted === citation.index ? "bg-primary/10 ring-1 ring-primary/30" : "",
          )}
          data-segment={citation.index}
          key={citation.index}
          ref={(node) => {
            if (node) refs.current.set(citation.index, node);
            else refs.current.delete(citation.index);
          }}
        >
          <span className="me-1.5 font-mono text-[10.5px] font-semibold text-muted-foreground">S{citation.index}</span>
          {citation.speaker ? <span className="font-medium text-foreground">{citation.speaker}</span> : null}
          {citation.timestamp ? <span className="ms-1.5 text-muted-foreground tabular-nums">{citation.timestamp}</span> : null}
          <p className="mt-0.5 text-secondary-foreground" dir="auto">
            {citation.text}
          </p>
        </li>
      ))}
    </ol>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      aria-label={copied ? "Copied" : "Copy answer"}
      className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors after:absolute after:-inset-1.5 hover:bg-accent hover:text-foreground relative focus-visible:outline-2 focus-visible:outline-ring"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        });
      }}
      title={copied ? "Copied" : "Copy"}
      type="button"
    >
      {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
    </button>
  );
}

function AssistantMessage({
  busy,
  evidenceIndexes,
  message,
  onEvidenceSelect,
  onRetry,
  retryAfterSeconds,
}: {
  busy: boolean;
  evidenceIndexes: ReadonlySet<number>;
  message: ChatMessage;
  onEvidenceSelect: (index: number) => void;
  onRetry: () => void;
  retryAfterSeconds: number;
}) {
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const [showCitations, setShowCitations] = useState(false);
  const parts = message.parts;
  const citations = useMemo(() => parts?.citations ?? [], [parts?.citations]);
  const steps = parts?.steps ?? [];
  const files = parts?.files ?? [];
  const sources = parts?.sources ?? [];
  const streaming = message.status === "streaming";
  const citedIndexes = useMemo(() => {
    const set = new Set(citations.map((citation) => citation.index));
    // While streaming, citations are not resolved yet; show chips for lines the page knows.
    for (const index of evidenceIndexes) set.add(index);
    return set;
  }, [citations, evidenceIndexes]);
  const selectEvidence = useCallback(
    (index: number) => {
      if (citations.some((citation) => citation.index === index)) {
        setShowCitations(true);
        setHighlighted(index);
      }
      if (evidenceIndexes.has(index)) onEvidenceSelect(index);
    },
    [citations, evidenceIndexes, onEvidenceSelect],
  );
  const isRetryable = message.status === "aborted" || message.status === "failed";
  const waiting = streaming && !message.content && !steps.some((step) => step.status === "running");

  return (
    <div className="flex min-w-0 flex-col" data-role="assistant" data-status={message.status}>
      <ToolSteps steps={steps} />
      {message.content ? (
        <MessageMarkdown
          onEvidenceSelect={selectEvidence}
          streaming={streaming}
          validSegmentIndexes={citedIndexes}
        >
          {message.content}
        </MessageMarkdown>
      ) : waiting ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden className="flex gap-1">
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:-0.3s] motion-reduce:animate-none" />
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:-0.15s] motion-reduce:animate-none" />
            <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 motion-reduce:animate-none" />
          </span>
          Thinking…
        </p>
      ) : message.status === "aborted" ? (
        <p className="text-sm text-muted-foreground">Stopped before a response was generated.</p>
      ) : message.status === "failed" ? (
        <p className="text-sm text-destructive">{FAILED_RESPONSE_MESSAGE}</p>
      ) : null}

      {files.length ? (
        <div className="mt-2.5 flex flex-col gap-1.5">
          {files.map((file) => (
            <FileCard file={file} key={file.id} />
          ))}
        </div>
      ) : null}

      {sources.length ? (
        <div className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Sources">
          {sources.map((source, index) => (
            <a
              className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-full border border-border bg-background px-2.5 text-xs text-secondary-foreground transition-colors hover:border-ring/50 hover:text-foreground"
              href={source.url}
              key={source.url}
              rel="noopener noreferrer nofollow"
              target="_blank"
              title={source.title}
            >
              <span className="font-mono text-[10px] text-muted-foreground">{index + 1}</span>
              <span className="truncate">{hostOf(source.url)}</span>
            </a>
          ))}
        </div>
      ) : null}

      {citations.length && showCitations ? <CitationList citations={citations} highlighted={highlighted} /> : null}

      {message.status === "aborted" && message.content ? (
        <p className="mt-1.5 text-xs font-medium text-muted-foreground">Stopped</p>
      ) : null}
      {message.status === "failed" && message.content ? (
        <p className="mt-1.5 text-xs font-medium text-destructive">{FAILED_RESPONSE_MESSAGE}</p>
      ) : null}

      {!streaming ? (
        <div className="mt-1 flex items-center gap-1 -ms-1.5">
          {message.content && message.status === "complete" ? <CopyButton text={message.content} /> : null}
          {citations.length ? (
            <button
              aria-expanded={showCitations}
              className="relative inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors after:absolute after:-inset-y-1.5 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => {
                setShowCitations((current) => !current);
                setHighlighted(null);
              }}
              type="button"
            >
              <ScrollText aria-hidden className="size-3.5" />
              {showCitations ? "Hide transcript lines" : `${citations.length} transcript line${citations.length === 1 ? "" : "s"}`}
            </button>
          ) : null}
          {isRetryable ? (
            <button
              className="relative inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-secondary-foreground transition-colors after:absolute after:-inset-y-1.5 hover:bg-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-ring"
              disabled={busy || retryAfterSeconds > 0}
              onClick={onRetry}
              type="button"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              {retryAfterSeconds > 0 ? `Retry in ${retryAfterSeconds}s` : "Retry"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function MeetingChatPanel(props: MeetingChatPanelProps) {
  return (
    <FilePreviewProvider>
      <MeetingChatPanelBody {...props} />
    </FilePreviewProvider>
  );
}

function MeetingChatPanelBody({
  className,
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
  const [isLoadingEarlier, setIsLoadingEarlier] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);
  const [pinned, setPinned] = useState(true);
  const activeRequestRef = useRef<ActiveChatRequest | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pinnedRef = useRef(true);
  const evidenceIndexes = useMemo(() => new Set(evidenceSegmentIndexes), [evidenceSegmentIndexes]);
  const sourceLabel = hasTranscript
    ? "Transcript ready"
    : hasMeetingRecord
      ? "Notes ready"
      : "No transcript yet";
  const isBusy = isLoadingHistory || isStreaming;
  const last = messages.at(-1);
  const scrollMarker = last
    ? `${last.id}:${last.content.length}:${last.status}:${last.parts?.steps?.length ?? 0}:${last.parts?.files?.length ?? 0}:${last.parts?.sources?.length ?? 0}`
    : "empty";

  const persistStop = useCallback(
    async (messageId: string) => {
      try {
        await workspaceFetch(`/api/meetings/${meetingId}/chat`, {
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

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTo({ behavior, top: node.scrollHeight });
  }, []);

  // Follow new text while the reader is at the bottom; leave them alone once they scroll up.
  useLayoutEffect(() => {
    if (pinnedRef.current) scrollToBottom();
  }, [scrollMarker, scrollToBottom]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (pinnedRef.current) scrollToBottom();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [scrollToBottom]);

  function handleScroll() {
    const node = scrollRef.current;
    if (!node) return;
    const atBottom = node.scrollHeight - node.scrollTop - node.clientHeight < STICK_TO_BOTTOM_PX;
    pinnedRef.current = atBottom;
    setPinned((current) => (current === atBottom ? current : atBottom));
  }

  useEffect(() => {
    const controller = new AbortController();

    async function hydrateThread() {
      setIsLoadingHistory(true);

      try {
        const response = await workspaceFetch(`/api/meetings/${meetingId}/chat?limit=50`, {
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
    const node = scrollRef.current;
    const previousHeight = node?.scrollHeight ?? 0;

    try {
      const response = await workspaceFetch(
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
      // Keep the reader's place after older messages are prepended.
      requestAnimationFrame(() => {
        if (node) node.scrollTop += node.scrollHeight - previousHeight;
      });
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
          ? {
              ...message,
              error: "aborted", status: "aborted",
              parts: message.parts
                ? {
                    ...message.parts,
                    steps: message.parts.steps?.map((step) =>
                      step.status === "running" ? { ...step, detail: "Stopped", status: "error" as const } : step,
                    ),
                  }
                : message.parts,
            }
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

    if (!content || isBusy || retryAfterSeconds > 0) {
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
    pinnedRef.current = true;
    setPinned(true);
    setDraft("");
    setError(null);
    setIsStreaming(true);
    setMessages((current) => [...current, userMessage, assistantMessage]);

    let streamAssistantMessageId = assistantMessageId;
    const updateAssistant = (update: (message: ChatMessage) => ChatMessage) =>
      setMessages((current) =>
        current.map((message) => (message.id === streamAssistantMessageId ? update(message) : message)),
      );

    try {
      const response = await workspaceFetch(`/api/meetings/${meetingId}/chat`, {
        body: JSON.stringify({ message: content }),
        cache: "no-store",
        headers: { Accept: "application/x-ndjson", "Content-Type": "application/json" },
        method: "POST",
        signal: abortController.signal,
      });

      if (!response.ok) {
        const metadata = await readFailureMetadata(response);
        const isRateLimited = response.status === 429;

        // A failed answer shows its own error and Retry inline; the banner
        // is only for states the thread cannot show (rate limit, history).
        if (isRateLimited) {
          setRetryAfterSeconds(metadata.retryAfterSeconds);
          setError(RATE_LIMIT_MESSAGE);
        }
        updateAssistant((message) => ({
          ...message,
          error: isRateLimited ? "rate_limited" : "request_failed",
          status: "failed",
        }));
        return;
      }

      if (!response.body) {
        throw new Error("Missing response body");
      }

      const serverAssistantMessageId = response.headers.get("X-Meeting-Chat-Assistant-Message-Id");
      const serverUserMessageId = response.headers.get("X-Meeting-Chat-User-Message-Id");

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
      let buffer = "";
      const outcome: { status: ChatStatus } = { status: "complete" };

      const handleLine = (line: string) => {
        if (!line.trim()) return;
        let event: MeetingAiEvent;
        try {
          event = JSON.parse(line) as MeetingAiEvent;
        } catch {
          return;
        }
        if (event.type === "text") {
          updateAssistant((message) => ({ ...message, content: `${message.content}${event.text}` }));
        } else if (event.type === "done") {
          outcome.status = event.status;
        } else {
          updateAssistant((message) => ({ ...message, parts: applyEvent(message.parts, event) }));
          if (event.type === "file") {
            window.dispatchEvent(
              new CustomEvent(MEETING_ATTACHMENT_ADDED_EVENT, { detail: { file: event.file, meetingId } }),
            );
          }
        }
      };

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) handleLine(line);
      }
      handleLine(buffer + decoder.decode());

      if (!abortController.signal.aborted) {
        const finalStatus = outcome.status;
        updateAssistant((message) => ({
          ...message,
          error: finalStatus === "complete" ? null : finalStatus === "failed" ? "request_failed" : "aborted",
          status: finalStatus,
        }));
      }
    } catch {
      if (!abortController.signal.aborted) {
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

  const inputDisabled = isLoadingHistory || retryAfterSeconds > 0;

  return (
    <section
      className={cn("relative flex min-h-0 flex-1 flex-col", className)}
      data-testid="meeting-chat-panel"
    >
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-4 text-xs text-muted-foreground">
        <span
          aria-hidden
          className={cn("size-1.5 rounded-full", hasMeetingRecord ? "bg-success" : "bg-muted-foreground/50")}
        />
        <span className="shrink-0">{sourceLabel}</span>
        <span className="ms-auto truncate" title="Your questions and answers are private. Files you create are shared with the meeting.">
          Only you see this chat
        </span>
      </div>

      <div
        aria-busy={isStreaming}
        aria-live="polite"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-gutter:stable]"
        onScroll={handleScroll}
        ref={scrollRef}
      >
        <div className="flex min-h-full flex-col gap-5 px-4 pt-4 pb-6">
          {hasEarlierMessages ? (
            <button
              className="mx-auto min-h-9 rounded-full border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-60"
              disabled={isLoadingEarlier || isBusy || retryAfterSeconds > 0}
              onClick={() => void loadEarlierMessages()}
              type="button"
            >
              {isLoadingEarlier ? "Loading earlier messages…" : "Load earlier messages"}
            </button>
          ) : null}

          {isLoadingHistory ? (
            <p className="m-auto text-sm text-muted-foreground">Loading conversation…</p>
          ) : messages.length === 0 ? (
            <div className="mt-auto flex flex-col gap-3">
              <div>
                <p className="text-[15px] font-semibold text-foreground">Ask OpenMeet AI</p>
                <p className="mt-1 text-sm leading-relaxed text-secondary-foreground">
                  {hasMeetingRecord
                    ? "Ask about decisions and follow-ups, research a topic on the web, or have it write up a doc for the meeting."
                    : "No meeting record yet. Turn on captions to ask about the conversation. You can still research a topic or draft a doc."}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {suggestions
                  .filter((suggestion) => hasMeetingRecord || suggestion.icon === Globe || suggestion.icon === Mail)
                  .map(({ icon: Icon, label, prompt }) => (
                    <button
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-[13px] text-secondary-foreground shadow-xs transition-colors hover:border-ring/50 hover:text-foreground disabled:opacity-60 pointer-coarse:min-h-11"
                      disabled={isBusy || retryAfterSeconds > 0}
                      key={label}
                      onClick={() => {
                        if (prompt.endsWith(" ")) setDraft(prompt);
                        else void sendPrompt(prompt);
                      }}
                      type="button"
                    >
                      <Icon aria-hidden className="size-3.5 text-muted-foreground" />
                      {label}
                    </button>
                  ))}
              </div>
            </div>
          ) : (
            messages.map((message) =>
              message.role === "user" ? (
                <div className="flex justify-end" data-role="user" key={message.id}>
                  <p
                    className="max-w-[85%] rounded-2xl rounded-br-md bg-muted px-3.5 py-2 text-sm leading-6 whitespace-pre-wrap break-words text-foreground"
                    dir="auto"
                  >
                    {message.content}
                  </p>
                </div>
              ) : (
                <AssistantMessage
                  busy={isBusy}
                  evidenceIndexes={evidenceIndexes}
                  key={message.id}
                  message={message}
                  onEvidenceSelect={onEvidenceSelect}
                  onRetry={() => retryAssistantMessage(message.id)}
                  retryAfterSeconds={retryAfterSeconds}
                />
              ),
            )
          )}
        </div>
      </div>

      {!pinned && messages.length ? (
        <button
          aria-label="Jump to latest"
          className="absolute start-1/2 z-10 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-dialog text-secondary-foreground shadow-md transition-colors hover:text-foreground rtl:translate-x-1/2"
          onClick={() => {
            pinnedRef.current = true;
            setPinned(true);
            scrollToBottom("smooth");
          }}
          style={{ bottom: "calc(var(--meeting-ai-composer-height, 88px) + 8px)" }}
          type="button"
        >
          <ArrowDown aria-hidden className="size-4" />
        </button>
      ) : null}

      {error ? (
        <div
          className="flex shrink-0 items-start gap-2 border-t border-border bg-destructive/8 px-4 py-2 text-xs leading-5 text-destructive"
          role="status"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          <span>{retryAfterSeconds > 0 ? `${error} Retry in ${retryAfterSeconds}s.` : error}</span>
        </div>
      ) : null}

      <div className="shrink-0 px-3 pt-1 pb-3">
        <AIInput
          ariaLabel="Ask this meeting"
          autoGrow
          className="rounded-3xl shadow-sm"
          disabled={inputDisabled}
          onChange={setDraft}
          onStop={stopStreaming}
          onSubmit={() => void sendPrompt()}
          placeholder={isLoadingHistory ? "Loading…" : "Ask about this meeting…"}
          streaming={isStreaming}
          trailingActions={
            isStreaming ? null : (
              <DictationButton
                disabled={inputDisabled}
                onTranscript={(text) => setDraft((current) => (current.trim() ? `${current.trimEnd()} ${text}` : text))}
              />
            )
          }
          value={draft}
          variant="compact"
        />
        <PanelFootnote />
      </div>
    </section>
  );
}

function PanelFootnote(): ReactNode {
  return (
    <p className="mt-1.5 px-2 text-center text-[11px] leading-4 text-muted-foreground">
      OpenMeet AI can make mistakes. Check important details.
    </p>
  );
}
