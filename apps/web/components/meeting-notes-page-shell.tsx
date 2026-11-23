"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Download,
  FileText,
  Paperclip,
  Pencil,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import {
  AlertDialog,
  Badge,
  Button,
  Card,
  Popover,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@openmeet/ui";
import { ClipsTab } from "@/components/meeting-notes/clips-tab";
import { CommentsTab } from "@/components/meeting-notes/comments-tab";
import { MetricsTab } from "@/components/meeting-notes/metrics-tab";
import {
  RecordingVideoPanel,
  type SeekRequest,
} from "@/components/meeting-notes/recording-video-panel";
import { TimelineTab } from "@/components/meeting-notes/timeline-tab";
import {
  buildChapters,
  buildSpeakerStats,
  buildTimelineSegments,
  transcriptSpanSeconds,
} from "@/components/meeting-notes/transcript-timeline";
import { saveEnhancedNotesAction } from "@/app/enhanced-notes/actions";
import {
  MeetingActionItemsPanel,
  type ActionItemView,
} from "@/components/action-items-workspace";
import { MeetingChatPanel } from "@/components/meeting-chat-panel";
import { PageChrome } from "@/components/connect/app-layout";
import type {
  AiActionItem,
  AiNotesPayload,
  AiNotesStatus,
} from "@/components/ai-notes-section";
import type { CurrentUser } from "@/lib/auth";
import {
  resolveNotesTemplateFromOptions,
  type StructuredNotesTemplate,
} from "@/lib/ai/templates";
import { pipeTablesToBullets } from "@/lib/markdown";
import {
  isMeetingNotesFreshness,
  MEETING_NOTES_FRESHNESS_POLL_MS,
  meetingNotesFreshnessKey,
  type MeetingNotesFreshness,
} from "@/lib/meeting-notes-freshness";
import { normalizeTranscriptSegments } from "@/lib/meeting-transcript";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";

type EditSaveState = "dirty" | "error" | "saved" | "saving";
type PipelineState = "active" | "complete" | "failed" | "pending";

interface MeetingNotesPageShellProps {
  actionItems: ActionItemView[];
  aiNotes: AiNotesPayload;
  canManageAiNotes: boolean;
  freshness: MeetingNotesFreshness;
  hasRoughNotes: boolean;
  roughNotes: string;
  meeting: {
    createdAt: string;
    durationMinutes: number;
    id: string;
    organizerName: string;
    scheduledAt: string | null;
    slug: string;
    title: string;
  };
  recordings: Array<{
    createdAt: string;
    durationSeconds: number | null;
    id: string;
    playbackUrl: string;
    sizeBytes: string;
    status: string;
  }>;
  transcript: {
    createdAt: string | null;
    provider: string | null;
    segments: unknown[] | null;
    text: string;
  };
  todoCount?: number;
  templateOptions: StructuredNotesTemplate[];
  user: CurrentUser;
}

interface ApiState {
  enhancedNotes: {
    actionItems: AiActionItem[];
    contentMd: string;
    editedAt: string | null;
    editedByName: string | null;
    error: string | null;
    provider: string;
    status: AiNotesStatus;
    summaryMd: string;
    template: string;
    updatedAt: string;
    version: number;
  } | null;
  notesTemplate: string;
  preferredLanguage: string;
  transcript: {
    createdAt: string;
    provider: string;
    text: string;
  } | null;
}

interface MeetingAttachment {
  createdAt: string;
  filename: string;
  id: string;
  sizeBytes: string;
}

// Speaker avatars reuse the same chart ramp the timeline/metrics tabs use, so a
// speaker keeps one colour identity across the whole page.
const avatarColorClasses = [
  "bg-[var(--chart-1)]",
  "bg-[var(--chart-2)]",
  "bg-[var(--chart-3)]",
  "bg-[var(--chart-4)]",
  "bg-[var(--chart-5)]",
];

function initials(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function avatarColorClass(value: string) {
  const normalizedValue = value.trim().toLocaleLowerCase();
  const identity = normalizedValue || "transcript";
  let hash = 0;

  for (let index = 0; index < identity.length; index += 1) {
    hash = (hash * 31 + identity.charCodeAt(index)) >>> 0;
  }

  return avatarColorClasses[hash % avatarColorClasses.length];
}

function statusLabel(status: AiNotesStatus | null) {
  switch (status) {
    case "done":
      return "AI notes ready";
    case "failed":
      return "AI notes failed";
    case "pending":
      return "Notes generating";
    case "running":
      return "Generating";
    default:
      return "Not generated";
  }
}

function statusBadgeColor(
  status: AiNotesStatus | null,
): "destructive" | "secondary" | "success" | "warning" {
  if (status === "done") {
    return "success";
  }

  if (status === "failed") {
    return "destructive";
  }

  if (status === "pending" || status === "running") {
    return "warning";
  }

  return "secondary";
}

function editSaveLabel(state: EditSaveState) {
  switch (state) {
    case "dirty":
      return "Unsaved";
    case "error":
      return "Save failed";
    case "saved":
      return "Saved";
    case "saving":
      return "Saving";
  }
}

function editSaveClass(state: EditSaveState) {
  if (state === "error") {
    return "text-destructive";
  }

  if (state === "dirty" || state === "saving") {
    return "text-warning";
  }

  return "text-primary";
}

function formatDateTime(value: string, timeZone: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone,
    timeStyle: "short",
  }).format(new Date(value));
}

function formatMeetingMeta(
  meeting: MeetingNotesPageShellProps["meeting"],
  timeZone: string,
) {
  const startsAt = meeting.scheduledAt ?? meeting.createdAt;

  return `${formatDateTime(startsAt, timeZone)} - ${meeting.durationMinutes} min`;
}

function formatSavedAt(value: string | null, timeZone: string) {
  if (!value) {
    return "not saved yet";
  }

  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(new Date(value));
}

function formatBytes(value: string) {
  const bytes = Number(value);

  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "size pending";
  }

  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function formatDuration(seconds: number | null) {
  if (!seconds || seconds <= 0) {
    return null;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

function attachmentErrorMessage(body: unknown, status: number) {
  if (
    body
    && typeof body === "object"
    && "error" in body
    && typeof (body as { error?: unknown }).error === "string"
  ) {
    return (body as { error: string }).error;
  }

  return `Attachment request failed (${status}).`;
}

function parseAttachments(body: unknown): MeetingAttachment[] | null {
  if (!body || typeof body !== "object" || !("attachments" in body)) {
    return null;
  }

  const attachments = (body as { attachments?: unknown }).attachments;
  if (!Array.isArray(attachments)) {
    return null;
  }

  return attachments.flatMap((attachment) => {
    if (!attachment || typeof attachment !== "object") {
      return [];
    }

    const record = attachment as Record<string, unknown>;
    if (
      typeof record.createdAt !== "string"
      || typeof record.filename !== "string"
      || typeof record.id !== "string"
      || typeof record.sizeBytes !== "string"
    ) {
      return [];
    }

    return [{
      createdAt: record.createdAt,
      filename: record.filename,
      id: record.id,
      sizeBytes: record.sizeBytes,
    }];
  });
}

function normalizeApiState(
  state: ApiState,
  templateOptions: StructuredNotesTemplate[],
): AiNotesPayload {
  const notesTemplate = resolveNotesTemplateFromOptions(
    state.notesTemplate,
    templateOptions,
  );
  const generatedTemplate = state.enhancedNotes?.template
    ? resolveNotesTemplateFromOptions(state.enhancedNotes.template, templateOptions)
    : null;

  return {
    actionItems: state.enhancedNotes?.actionItems ?? [],
    contentMd: state.enhancedNotes?.contentMd ?? "",
    editedAt: state.enhancedNotes?.editedAt ?? null,
    editedByName: state.enhancedNotes?.editedByName ?? null,
    error: state.enhancedNotes?.error ?? null,
    generatedTemplate: generatedTemplate?.key ?? null,
    notesTemplate: notesTemplate.key,
    preferredLanguage:
      state.preferredLanguage === "ar" || state.preferredLanguage === "en"
        ? state.preferredLanguage
        : "und",
    provider: state.enhancedNotes?.provider ?? null,
    status: state.enhancedNotes?.status ?? null,
    summaryMd: state.enhancedNotes?.summaryMd ?? "",
    transcriptCreatedAt: state.transcript?.createdAt ?? null,
    transcriptProvider: state.transcript?.provider ?? null,
    transcriptText: state.transcript?.text ?? "",
    updatedAt: state.enhancedNotes?.updatedAt ?? null,
    version: state.enhancedNotes?.version ?? 0,
  };
}

function MarkdownBlock({
  children,
  preferredLanguage,
}: {
  children: string;
  preferredLanguage: AiNotesPayload["preferredLanguage"];
}) {
  const content = pipeTablesToBullets(children).trim();

  if (!content) {
    return null;
  }

  return (
    <div
      className="notes-body"
      dir="auto"
      lang={preferredLanguage}
    >
      <ReactMarkdown
        components={{
          h1: ({ children: headingChildren }) => <h4>{headingChildren}</h4>,
          h2: ({ children: headingChildren }) => <h4>{headingChildren}</h4>,
          h3: ({ children: headingChildren }) => <h4>{headingChildren}</h4>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function pipelineStepClass(state: PipelineState) {
  if (state === "complete") {
    return "bg-success text-white";
  }

  if (state === "failed") {
    return "bg-destructive text-white";
  }

  if (state === "active") {
    return "bg-warning/15 text-warning";
  }

  return "bg-muted text-muted-foreground";
}

function PipelineIcon({ state }: { state: PipelineState }) {
  if (state === "complete") {
    return <Check size={11} strokeWidth={3.5} />;
  }

  if (state === "active") {
    return <RefreshCw size={11} strokeWidth={2.5} />;
  }

  return <Circle size={9} strokeWidth={2.5} />;
}

function formatTranscriptProvider(provider: string | null) {
  if (!provider || provider.toLowerCase().includes("sautech")) {
    return "Speech recognition";
  }

  return provider;
}

function buildPipelineSteps({
  aiNotes,
  recordings,
  transcript,
}: {
  aiNotes: AiNotesPayload;
  recordings: MeetingNotesPageShellProps["recordings"];
  transcript: MeetingNotesPageShellProps["transcript"];
}) {
  const hasRecording = recordings.length > 0;
  const hasTranscript = Boolean(transcript.createdAt || transcript.text);
  const hasNotesSource = hasRecording || hasTranscript;
  const isProcessing = aiNotes.status === "pending" || aiNotes.status === "running";
  const failed = aiNotes.status === "failed";

  return [
    {
      label: hasRecording
        ? "Recording uploaded"
        : hasTranscript
          ? "Caption transcript saved"
          : "Awaiting transcript",
      state: hasNotesSource ? "complete" : isProcessing ? "active" : "pending",
    },
    {
      label: `Transcribed (${formatTranscriptProvider(transcript.provider)})`,
      state: hasTranscript
        ? "complete"
        : failed
          ? "failed"
          : hasNotesSource && isProcessing
            ? "active"
            : "pending",
    },
    {
      label: "Notes generated",
      state:
        aiNotes.status === "done"
          ? "complete"
          : failed
            ? "failed"
            : hasTranscript && isProcessing
              ? "active"
              : "pending",
    },
  ] satisfies Array<{ label: string; state: PipelineState }>;
}

export function MeetingNotesPageShell({
  actionItems,
  aiNotes: initialAiNotes,
  canManageAiNotes,
  freshness,
  hasRoughNotes,
  meeting,
  recordings,
  roughNotes,
  templateOptions,
  transcript,
  todoCount,
  user,
}: MeetingNotesPageShellProps) {
  const router = useRouter();
  const timeZone = useBrowserTimeZone();
  const notesEditorId = useId();
  const [aiNotes, setAiNotes] = useState(initialAiNotes);
  const [selectedTemplate, setSelectedTemplate] = useState<string>(
    initialAiNotes.notesTemplate,
  );
  const [pendingTemplate, setPendingTemplate] = useState<string | null>(null);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [editableContentMd, setEditableContentMd] = useState(initialAiNotes.contentMd);
  const [editSavedAt, setEditSavedAt] = useState(
    initialAiNotes.editedAt ?? initialAiNotes.updatedAt,
  );
  const [editSaveState, setEditSaveState] = useState<EditSaveState>("saved");
  const [editSaveError, setEditSaveError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<MeetingAttachment[] | null>(null);
  const [attachmentsError, setAttachmentsError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [activeNotesTab, setActiveNotesTab] = useState<
    "ask" | "notes" | "summary" | "tasks" | "transcript"
  >("summary");
  const [pendingTranscriptIndex, setPendingTranscriptIndex] = useState<number | null>(
    null,
  );
  const [highlightedTranscriptIndex, setHighlightedTranscriptIndex] = useState<
    number | null
  >(null);
  const [rightRailTab, setRightRailTab] = useState<
    "clips" | "comment" | "metrics" | "timeline"
  >("timeline");
  const [seekRequest, setSeekRequest] = useState<SeekRequest | null>(null);
  const [playerTime, setPlayerTime] = useState(0);
  const [playerDuration, setPlayerDuration] = useState<number | null>(null);
  const [, startEditSaveTransition] = useTransition();
  const isMountedRef = useRef(false);
  const latestEditContentRef = useRef(initialAiNotes.contentMd);
  const lastSavedContentRef = useRef(initialAiNotes.contentMd);
  const editSaveSequenceRef = useRef(0);
  const editVersionRef = useRef(initialAiNotes.version);
  const editConflictRef = useRef(false);
  const transcriptNodesRef = useRef(new Map<number, HTMLDivElement>());
  const freshnessKey = meetingNotesFreshnessKey(freshness);
  const latestFreshnessKeyRef = useRef(freshnessKey);
  const initialAiNotesKey = [
    initialAiNotes.status ?? "none",
    initialAiNotes.updatedAt ?? "none",
    initialAiNotes.version,
  ].join(":");
  const lastInitialAiNotesKeyRef = useRef(initialAiNotesKey);
  const transcriptLines = useMemo(
    () => normalizeTranscriptSegments(transcript.segments),
    [transcript.segments],
  );
  const evidenceSegmentIndexes = useMemo(
    () => transcriptLines.map((line) => line.index),
    [transcriptLines],
  );
  // The right rail needs real seconds (for the scrubber) and real speaker ids
  // (for talk time), both of which `normalizeTranscriptSegments` discards, so it
  // re-reads the stored segment JSON with matching indexing.
  const timelineSegments = useMemo(
    () => buildTimelineSegments(transcript.segments),
    [transcript.segments],
  );
  const timelineChapters = useMemo(
    () => buildChapters(timelineSegments),
    [timelineSegments],
  );
  const speakerStats = useMemo(
    () => buildSpeakerStats(timelineSegments),
    [timelineSegments],
  );
  const transcriptTextByIndex = useMemo(
    () => new Map(transcriptLines.map((line) => [line.index, line.text])),
    [transcriptLines],
  );
  const transcriptSpan = useMemo(
    () => transcriptSpanSeconds(timelineSegments),
    [timelineSegments],
  );
  const pipelineSteps = buildPipelineSteps({ aiNotes, recordings, transcript });
  const selectedTemplateDetails = resolveNotesTemplateFromOptions(
    selectedTemplate,
    templateOptions,
  );
  const pendingTemplateDetails = pendingTemplate
    ? resolveNotesTemplateFromOptions(pendingTemplate, templateOptions)
    : selectedTemplateDetails;
  const generatedTemplateDetails = aiNotes.generatedTemplate
    ? resolveNotesTemplateFromOptions(aiNotes.generatedTemplate, templateOptions)
    : null;
  const isProcessing = aiNotes.status === "pending" || aiNotes.status === "running";
  const wordCount = editableContentMd.trim()
    ? editableContentMd.trim().split(/\s+/).length
    : 0;
  const hasTranscript = Boolean(transcript.createdAt || transcript.text);
  const hasNotesSource = recordings.length > 0 || hasTranscript;
  const hasUnsavedEditorText = editSaveState !== "saved";
  const regenerateTitle = pendingTemplate
    ? `Regenerate in ${pendingTemplateDetails.label} format?`
    : "Regenerate AI notes?";

  const registerTranscriptNode = useCallback(
    (segmentIndex: number, node: HTMLDivElement | null) => {
      if (node) {
        transcriptNodesRef.current.set(segmentIndex, node);
      } else {
        transcriptNodesRef.current.delete(segmentIndex);
      }
    },
    [],
  );

  const handleEvidenceSelect = useCallback(
    (segmentIndex: number) => {
      if (!evidenceSegmentIndexes.includes(segmentIndex)) {
        return;
      }

      setActiveNotesTab("transcript");
      setTranscriptOpen(true);
      setPendingTranscriptIndex(segmentIndex);
    },
    [evidenceSegmentIndexes],
  );

  const handleSeek = useCallback((seconds: number) => {
    setSeekRequest((current) => ({
      nonce: (current?.nonce ?? 0) + 1,
      seconds: Math.max(0, seconds),
    }));
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    latestFreshnessKeyRef.current = freshnessKey;
  }, [freshnessKey]);

  useEffect(() => {
    const controller = new AbortController();
    setAttachments(null);
    setAttachmentsError(null);

    async function loadAttachments() {
      try {
        const response = await fetch(
          `/api/meetings/${encodeURIComponent(meeting.id)}/attachments`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );
        const body: unknown = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(attachmentErrorMessage(body, response.status));
        }

        const nextAttachments = parseAttachments(body);
        if (!nextAttachments) {
          throw new Error("Attachment response was invalid.");
        }

        if (!controller.signal.aborted) {
          setAttachments(nextAttachments);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setAttachments([]);
        setAttachmentsError(
          error instanceof Error
            ? error.message
            : "Attachments are temporarily unavailable. Try again in a moment.",
        );
      }
    }

    void loadAttachments();

    return () => controller.abort();
  }, [meeting.id]);

  useEffect(() => {
    if (
      lastInitialAiNotesKeyRef.current === initialAiNotesKey ||
      editSaveState !== "saved" ||
      isEditingNotes
    ) {
      return;
    }

    lastInitialAiNotesKeyRef.current = initialAiNotesKey;
    latestEditContentRef.current = initialAiNotes.contentMd;
    lastSavedContentRef.current = initialAiNotes.contentMd;
    editVersionRef.current = initialAiNotes.version;
    editConflictRef.current = false;
    setAiNotes(initialAiNotes);
    setSelectedTemplate(initialAiNotes.notesTemplate);
    setEditableContentMd(initialAiNotes.contentMd);
    setEditSavedAt(initialAiNotes.editedAt ?? initialAiNotes.updatedAt);
    setEditSaveError(null);
    setRequestError(null);
  }, [editSaveState, initialAiNotes, initialAiNotesKey, isEditingNotes]);

  useEffect(() => {
    if (hasTranscript && !isProcessing) {
      return;
    }

    const controller = new AbortController();
    let timeoutId: number | null = null;

    async function pollFreshness() {
      if (document.visibilityState === "hidden") {
        timeoutId = window.setTimeout(
          pollFreshness,
          MEETING_NOTES_FRESHNESS_POLL_MS,
        );
        return;
      }

      try {
        const response = await fetch(
          `/api/meetings/${meeting.id}/chat?freshness=1`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as { freshness?: unknown };

        if (!isMeetingNotesFreshness(payload.freshness)) {
          return;
        }

        const nextFreshnessKey = meetingNotesFreshnessKey(payload.freshness);

        if (nextFreshnessKey !== latestFreshnessKeyRef.current) {
          router.refresh();
        }
      } catch {
        // Freshness polling is best-effort and must not disrupt notes or chat.
      } finally {
        if (!controller.signal.aborted) {
          timeoutId = window.setTimeout(
            pollFreshness,
            MEETING_NOTES_FRESHNESS_POLL_MS,
          );
        }
      }
    }

    timeoutId = window.setTimeout(
      pollFreshness,
      MEETING_NOTES_FRESHNESS_POLL_MS,
    );

    return () => {
      controller.abort();

      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [hasTranscript, isProcessing, meeting.id, router]);

  useEffect(() => {
    if (pendingTranscriptIndex === null || !transcriptOpen) {
      return;
    }

    const node = transcriptNodesRef.current.get(pendingTranscriptIndex);

    if (!node) {
      setPendingTranscriptIndex(null);
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      node.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "center",
      });
      setHighlightedTranscriptIndex(pendingTranscriptIndex);
      setPendingTranscriptIndex(null);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pendingTranscriptIndex, transcriptOpen, transcriptLines]);

  useEffect(() => {
    if (highlightedTranscriptIndex === null) {
      return;
    }

    const timeoutId = window.setTimeout(
      () => setHighlightedTranscriptIndex(null),
      2_200,
    );
    return () => window.clearTimeout(timeoutId);
  }, [highlightedTranscriptIndex]);

  function resetEditorFromNotes(nextNotes: AiNotesPayload) {
    latestEditContentRef.current = nextNotes.contentMd;
    lastSavedContentRef.current = nextNotes.contentMd;
    setEditableContentMd(nextNotes.contentMd);
    setEditSavedAt(nextNotes.editedAt ?? nextNotes.updatedAt);
    editVersionRef.current = nextNotes.version;
    editConflictRef.current = false;
    setEditSaveError(null);
    setEditSaveState("saved");
  }

  useEffect(() => {
    if (
      !canManageAiNotes ||
      editConflictRef.current ||
      editableContentMd === lastSavedContentRef.current
    ) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const contentToSave = latestEditContentRef.current;
      const saveSequence = editSaveSequenceRef.current + 1;
      editSaveSequenceRef.current = saveSequence;
      setEditSaveError(null);
      setEditSaveState("saving");

      startEditSaveTransition(() => {
        void saveEnhancedNotesAction({
          contentMd: contentToSave,
          expectedVersion: editVersionRef.current,
          meetingId: meeting.id,
        })
          .then((result) => {
            if (!isMountedRef.current || saveSequence !== editSaveSequenceRef.current) {
              return;
            }

            if (!result.ok) {
              editConflictRef.current = true;
              setEditSaveError(result.message);
              setEditSaveState("error");
              return;
            }

            lastSavedContentRef.current = contentToSave;
            editVersionRef.current = result.version;
            setEditSavedAt(result.editedAt);
            setAiNotes((current) => ({
              ...current,
              contentMd: contentToSave,
              editedAt: result.editedAt,
              editedByName: result.editedByName,
              updatedAt: result.updatedAt,
              version: result.version,
            }));
            setEditSaveState(
              latestEditContentRef.current === contentToSave ? "saved" : "dirty",
            );
          })
          .catch((error) => {
            if (!isMountedRef.current || saveSequence !== editSaveSequenceRef.current) {
              return;
            }

            setEditSaveError(
              error instanceof Error ? error.message : "Enhanced notes save failed",
            );
            setEditSaveState("error");
          });
      });
    }, 1500);

    return () => window.clearTimeout(timeoutId);
  }, [canManageAiNotes, editableContentMd, meeting.id, startEditSaveTransition]);

  function handleEditContentChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (!canManageAiNotes) {
      return;
    }

    const nextContent = event.currentTarget.value;
    latestEditContentRef.current = nextContent;
    setEditableContentMd(nextContent);
    setEditSaveError(null);
    setEditSaveState(
      nextContent === lastSavedContentRef.current ? "saved" : "dirty",
    );
  }

  function openRegenerateConfirm(template: string) {
    if (!canManageAiNotes) {
      return;
    }

    setPendingTemplate(template);
    setTemplateOpen(false);
    setRequestError(null);
    setIsConfirmOpen(true);
  }

  function handleTemplateChange(value: string) {
    if (!canManageAiNotes) {
      return;
    }

    setTemplateOpen(false);

    const nextTemplate = templateOptions.find(
      (template) => template.key === value && template.selectable,
    );

    if (!nextTemplate || value === selectedTemplate) {
      return;
    }

    openRegenerateConfirm(value);
  }

  async function handleConfirmRegenerate() {
    if (!canManageAiNotes) {
      return;
    }

    const template = pendingTemplate ?? selectedTemplate;

    editSaveSequenceRef.current += 1;
    setIsConfirmOpen(false);
    setSelectedTemplate(template);
    setIsRegenerating(true);
    setRequestError(null);
    setIsEditingNotes(false);
    setAiNotes((current) => ({
      ...current,
      error: null,
      notesTemplate: template,
      status: "running",
    }));

    try {
      const response = await fetch(`/api/meetings/${meeting.id}/process`, {
        body: JSON.stringify({ template }),
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const data = (await response.json()) as ApiState & { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? `AI processing failed with HTTP ${response.status}`);
      }

      const nextState = normalizeApiState(data, templateOptions);
      setAiNotes(nextState);
      setSelectedTemplate(nextState.notesTemplate);
      resetEditorFromNotes(nextState);
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "AI processing failed";
      setRequestError(message);
      setAiNotes((current) => ({
        ...current,
        error: message,
        status: "failed",
      }));
    } finally {
      setPendingTemplate(null);
      setIsRegenerating(false);
    }
  }

  return (
    <>
      <PageChrome
        bodyClassName="p-0"
        bodyPadding="none"
        header={
          <div>
            <Link
              href="/notes"
              className="flex items-center gap-1 text-sm text-secondary-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> All notes
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <h1 className="text-display-xs font-semibold tracking-tight text-foreground">{meeting.title}</h1>
              <Badge color={statusBadgeColor(aiNotes.status)} size="sm" variant="soft">
                {aiNotes.status === "done" ? "Summary ready" : statusLabel(aiNotes.status)}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-secondary-foreground">
              {formatMeetingMeta(meeting, timeZone)} &middot; Hosted by {meeting.organizerName}
            </p>
            {aiNotes.editedAt && aiNotes.editedByName ? (
              <p className="mt-1 flex items-center gap-1 text-xs text-secondary-foreground">
                <Pencil aria-hidden="true" className="size-3" />
                Edited by {aiNotes.editedByName}
              </p>
            ) : null}
          </div>
        }
        headerActions={
          <>
            {canManageAiNotes ? (
              <Popover
                onOpenChange={setTemplateOpen}
                open={templateOpen}
                trigger={
                  <Button
                    appearance="outline"
                    aria-label="Notes template"
                    disabled={isProcessing || isRegenerating}
                    endIcon={<ChevronDown className="size-3.5" />}
                    size="sm"
                    startIcon={<FileText className="size-4" />}
                    variant="secondary"
                  >
                    {selectedTemplateDetails.label}
                  </Button>
                }
              >
                <Popover.Popup align="end" className="w-80 p-0" sideOffset={8}>
                  <div className="px-4 pb-2 pt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Note template
                  </div>
                  <div className="max-h-96 overflow-y-auto px-2 pb-2" role="listbox">
                    {templateOptions
                      .filter((template) => template.selectable)
                      .map((template) => (
                        <button
                          aria-selected={template.key === selectedTemplate}
                          className="flex w-full items-start justify-between gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-muted"
                          key={template.key}
                          onClick={() => handleTemplateChange(template.key)}
                          role="option"
                          type="button"
                        >
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-foreground">
                              {template.label}
                            </span>
                            <span className="mt-0.5 block text-xs text-secondary-foreground">
                              {template.description}
                            </span>
                          </span>
                          {template.key === selectedTemplate ? (
                            <Check
                              aria-hidden="true"
                              className="mt-0.5 size-4 shrink-0 text-primary"
                            />
                          ) : null}
                        </button>
                      ))}
                  </div>
                  <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
                    Changing the template rewrites the prompt contract and regenerates
                    the notes.
                  </p>
                </Popover.Popup>
              </Popover>
            ) : (
              <div
                className="grid max-w-64 gap-0.5 text-xs leading-snug text-muted-foreground"
                data-testid="ai-notes-read-only"
              >
                <span className="text-sm font-semibold text-foreground">
                  {selectedTemplateDetails.label}
                </span>
                <span>Only the meeting organizer can edit or regenerate shared AI notes.</span>
              </div>
            )}
            {aiNotes.status === "done" ? (
              <Button
                appearance="outline"
                nativeButton={false}
                render={<Link download href={`/api/meetings/${meeting.id}/export.md`} />}
                size="sm"
                variant="secondary"
              >
                <Download aria-hidden="true" className="size-4" />
                Download .md
              </Button>
            ) : (
              <Button
                appearance="outline"
                disabled
                size="sm"
                startIcon={<Download className="size-4" />}
                variant="secondary"
              >
                Download .md
              </Button>
            )}
            {canManageAiNotes ? (
              <Button
                appearance={isEditingNotes ? "solid" : "outline"}
                disabled={aiNotes.status !== "done"}
                onClick={() => setIsEditingNotes((current) => !current)}
                size="sm"
                startIcon={
                  isEditingNotes ? (
                    <Check className="size-4" />
                  ) : (
                    <Pencil className="size-4" />
                  )
                }
                variant={isEditingNotes ? "primary" : "secondary"}
              >
                {isEditingNotes ? "Done" : "Edit"}
              </Button>
            ) : null}
          </>
        }
        pageTitle="Meeting notes"
      />
      <div className="relative flex h-full min-h-[560px] min-w-0 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto pb-10">
          <main
            aria-label="Meeting notes"
            className="min-h-full"
            data-screen-label="Meeting notes"
            id="meeting-notes-content"
          >
            <div className="relative grid min-h-full grid-cols-1 lg:grid-cols-2">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-border lg:block"
              />

              <div className="flex min-w-0 flex-col gap-4 p-6">
                <Tabs
                  aria-label="Meeting summary sections"
                  onValueChange={(value) =>
                    setActiveNotesTab(value as "ask" | "summary" | "tasks" | "transcript")
                  }
                  value={activeNotesTab}
                >
                  <TabsList size="sm" variant="boxed">
                    <TabsTrigger value="summary">Summary</TabsTrigger>
                    <TabsTrigger value="transcript">Transcript</TabsTrigger>
                    <TabsTrigger value="tasks">Tasks</TabsTrigger>
                    <TabsTrigger value="ask">Ask AI</TabsTrigger>
                  </TabsList>
                  <TabsContent className="mt-4" value="summary">
                <section className="flex min-w-0 flex-col gap-3" id="meeting-notes-summary">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles aria-hidden="true" className="size-4 text-primary" />
                      <h2 className="text-sm font-semibold text-foreground">AI Summary</h2>
                      {generatedTemplateDetails ? (
                        <Badge color="secondary" size="sm" variant="soft">
                          {generatedTemplateDetails.label}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                      {isEditingNotes ? (
                        <span
                          aria-live="polite"
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${editSaveClass(editSaveState)}`}
                          role="status"
                        >
                          {editSaveState === "saving" ? (
                            <RefreshCw aria-hidden="true" className="size-3 animate-spin" />
                          ) : (
                            <Check aria-hidden="true" className="size-3" />
                          )}
                          {editSaveLabel(editSaveState)}
                        </span>
                      ) : null}
                      {canManageAiNotes ? (
                        <Button
                          appearance="ghost"
                          disabled={!hasNotesSource || isProcessing || isRegenerating}
                          onClick={() => openRegenerateConfirm(selectedTemplate)}
                          size="sm"
                          startIcon={<RefreshCw className="size-4" />}
                          variant="secondary"
                        >
                          {aiNotes.status === "done" || aiNotes.status === "failed"
                            ? "Regenerate"
                            : "Generate"}
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  {requestError || (aiNotes.error && aiNotes.status === "failed") ? (
                    <p
                      aria-live="polite"
                      className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs leading-relaxed text-destructive"
                      role="status"
                    >
                      {requestError ?? aiNotes.error}
                    </p>
                  ) : null}

                  {aiNotes.status === "done" ? (
                    <>
                      {isEditingNotes ? (
                        <div className="flex flex-col gap-2">
                          <Textarea
                            aria-describedby={`${notesEditorId}-meta`}
                            aria-label="Edit AI notes"
                            className="min-h-80 font-mono text-sm leading-relaxed"
                            dir="auto"
                            id={notesEditorId}
                            lang={aiNotes.preferredLanguage}
                            onChange={handleEditContentChange}
                            spellCheck
                            value={editableContentMd}
                          />
                          <div
                            className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
                            id={`${notesEditorId}-meta`}
                          >
                            <span>
                              {wordCount} {wordCount === 1 ? "word" : "words"} &middot; saved{" "}
                              {formatSavedAt(editSavedAt, timeZone)}
                            </span>
                            <span>{editableContentMd.length} chars</span>
                          </div>
                        </div>
                      ) : (
                        <MarkdownBlock preferredLanguage={aiNotes.preferredLanguage}>
                          {editableContentMd}
                        </MarkdownBlock>
                      )}

                      {editSaveError ? (
                        <p
                          aria-live="polite"
                          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs leading-relaxed text-destructive"
                          role="status"
                        >
                          {editSaveError}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <div className="flex items-start gap-2.5 py-4 text-sm text-muted-foreground">
                      <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                      <p className="leading-relaxed">
                        {isProcessing
                          ? "Notes are generating from the meeting transcript."
                          : hasNotesSource
                            ? "No summary yet. Generate one from the transcript."
                            : "Generate AI notes after a transcript is available."}
                      </p>
                    </div>
                  )}

                  {roughNotes.trim() ? (
                    <section className="mt-1 border-t border-border pt-4" dir="auto">
                      <h3 className="text-sm font-semibold text-foreground">Rough notes</h3>
                      <div className="mt-2 text-sm text-secondary-foreground">
                        <MarkdownBlock preferredLanguage={aiNotes.preferredLanguage}>
                          {roughNotes}
                        </MarkdownBlock>
                      </div>
                    </section>
                  ) : null}
                </section>
                  </TabsContent>

                  <TabsContent className="mt-4" value="tasks">
                <section className="flex min-w-0 flex-col gap-3" id="meeting-notes-action-items">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 aria-hidden="true" className="size-4 text-warning" />
                      <h2 className="text-sm font-semibold text-foreground">Action items</h2>
                    </div>
                    <Badge color="warning" size="sm" variant="soft">
                      {actionItems.filter((item) => !item.done).length} open
                    </Badge>
                  </div>
                  <MeetingActionItemsPanel
                    initialItems={actionItems}
                    key={actionItems.map((item) => `${item.id}:${item.updatedAt}:${item.done}`).join("|")}
                    meetingId={meeting.id}
                  />
                </section>
                  </TabsContent>

                  <TabsContent className="mt-4" value="transcript">
                <section
                  className="flex min-w-0 flex-col"
                  data-testid="notes-transcript-card"
                  id="meeting-notes-transcript"
                >
                  <button
                    aria-controls="meeting-notes-transcript-body"
                    aria-expanded={transcriptOpen}
                    className="flex w-full items-center justify-between gap-3 rounded-lg py-1 text-left hover:bg-muted/60"
                    onClick={() => setTranscriptOpen((current) => !current)}
                    type="button"
                  >
                    <span className="flex items-center gap-2">
                      <FileText aria-hidden="true" className="size-4 text-muted-foreground" />
                      <span className="text-sm font-semibold text-foreground">Transcript</span>
                      <Badge color="secondary" size="sm" variant="soft">
                        {transcriptLines.length > 0 ? "Diarized" : "Raw"}
                      </Badge>
                    </span>
                    {transcriptOpen ? (
                      <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
                    )}
                  </button>
                  {transcriptOpen ? (
                    <div
                      className="mt-3 flex flex-col gap-3.5 border-t border-border pt-4"
                      id="meeting-notes-transcript-body"
                    >
                      {transcriptLines.length > 0 ? (
                        transcriptLines.map((line) => (
                          <div
                            className="portal-transcript-line flex gap-2.5 rounded-lg p-1 transition-colors hover:bg-muted/60"
                            data-highlighted={
                              highlightedTranscriptIndex === line.index
                                ? "true"
                                : undefined
                            }
                            id={`meeting-transcript-segment-${line.index}`}
                            key={line.index}
                            ref={(node) => registerTranscriptNode(line.index, node)}
                          >
                            <span
                              aria-hidden="true"
                              className={`grid size-[26px] shrink-0 place-items-center rounded-full text-[10px] font-bold text-white ${avatarColorClass(line.speaker ?? "Transcript")}`}
                            >
                              {initials(line.speaker ?? "Transcript") || "T"}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-baseline gap-2">
                                <span className="text-xs font-semibold text-foreground">
                                  {line.speaker ?? "Transcript"}
                                </span>
                                {line.timestamp ? (
                                  <span className="font-mono text-[10.5px] text-muted-foreground">
                                    {line.timestamp}
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-0.5 text-sm leading-relaxed text-secondary-foreground">
                                {line.text}
                              </p>
                            </div>
                          </div>
                        ))
                      ) : transcript.text ? (
                        <pre className="overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-secondary-foreground">
                          {transcript.text}
                        </pre>
                      ) : (
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          Transcript text will appear after transcription completes.
                        </p>
                      )}
                    </div>
                  ) : null}
                </section>
                  </TabsContent>

                  <TabsContent className="mt-4" value="ask">
                    <MeetingChatPanel
                      className="h-[min(720px,75dvh)] overflow-clip rounded-xl border border-border"
                      evidenceSegmentIndexes={evidenceSegmentIndexes}
                      hasMeetingRecord={Boolean(
                        hasTranscript ||
                          hasRoughNotes ||
                          editableContentMd.trim() ||
                          aiNotes.summaryMd.trim(),
                      )}
                      hasTranscript={hasTranscript}
                      meetingId={meeting.id}
                      onEvidenceSelect={handleEvidenceSelect}
                    />
                  </TabsContent>
                </Tabs>
              </div>

              <aside className="flex min-w-0 flex-col gap-4 p-6">
                <RecordingVideoPanel
                  onDurationChange={setPlayerDuration}
                  onTimeUpdate={setPlayerTime}
                  recordings={recordings}
                  seekRequest={seekRequest}
                />

                <div data-testid="notes-right-rail">
                  <Tabs
                    aria-label="Recording insights"
                    onValueChange={(value) =>
                      setRightRailTab(
                        value as "clips" | "comment" | "metrics" | "timeline",
                      )
                    }
                    value={rightRailTab}
                  >
                    <TabsList size="sm" variant="boxed">
                      <TabsTrigger value="timeline">Timeline</TabsTrigger>
                      <TabsTrigger value="comment">Comment</TabsTrigger>
                      <TabsTrigger value="clips">Clips</TabsTrigger>
                      <TabsTrigger value="metrics">Metrics</TabsTrigger>
                    </TabsList>

                    <TabsContent className="mt-4" value="timeline">
                      <TimelineTab
                        chapters={timelineChapters}
                        currentTime={playerTime}
                        hasRecording={recordings.length > 0}
                        onOpenTranscript={handleEvidenceSelect}
                        onSeek={handleSeek}
                        segments={timelineSegments}
                        speakerStats={speakerStats.stats}
                      />
                    </TabsContent>

                    <TabsContent className="mt-4" value="comment">
                      <CommentsTab
                        meetingId={meeting.id}
                        onOpenTranscript={handleEvidenceSelect}
                        timeZone={timeZone}
                        transcriptTextByIndex={transcriptTextByIndex}
                      />
                    </TabsContent>

                    <TabsContent className="mt-4" value="clips">
                      <ClipsTab
                        currentTime={playerTime}
                        hasRecording={recordings.length > 0}
                        meetingId={meeting.id}
                        onOpenTranscript={handleEvidenceSelect}
                        onSeek={handleSeek}
                        segments={timelineSegments}
                      />
                    </TabsContent>

                    <TabsContent className="mt-4" value="metrics">
                      <MetricsTab
                        actionItemCount={actionItems.length}
                        basis={speakerStats.basis}
                        durationSeconds={
                          playerDuration ??
                          transcriptSpan ??
                          (meeting.durationMinutes > 0
                            ? meeting.durationMinutes * 60
                            : null)
                        }
                        measuredSeconds={speakerStats.measuredSeconds}
                        segmentCount={timelineSegments.length}
                        speakerStats={speakerStats.stats}
                      />
                    </TabsContent>
                  </Tabs>
                </div>

                <Card
                  className="px-[18px] py-4"
                  data-testid="notes-pipeline"
                  padding="none"
                >
                  <div className="mb-3 text-[11px] font-bold uppercase tracking-[.05em] text-muted-foreground">
                    Pipeline
                  </div>
                  <div className="flex flex-col">
                    {pipelineSteps.map((step, index) => (
                      <div key={step.label}>
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`grid size-[18px] place-items-center rounded-full ${pipelineStepClass(step.state)}`}
                          >
                            <PipelineIcon state={step.state} />
                          </span>
                          <span className="text-[12.5px]">{step.label}</span>
                        </div>
                        {index < pipelineSteps.length - 1 ? (
                          <div
                            className={`ms-[8.5px] h-[11px] w-px ${
                              step.state === "complete" ? "bg-success" : "bg-border"
                            }`}
                          />
                        ) : null}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3.5 flex flex-col gap-2 border-t border-border pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11.5px] text-muted-foreground">Model</span>
                      <span className="text-[11.5px] font-semibold">
                        {aiNotes.provider ?? "Pending"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11.5px] text-muted-foreground">
                        Template
                      </span>
                      <span className="text-[11.5px] font-semibold">
                        {selectedTemplateDetails.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11.5px] text-muted-foreground">
                        Generated with
                      </span>
                      <span className="text-[11.5px] font-semibold">
                        {generatedTemplateDetails?.label ?? "Pending"}
                      </span>
                    </div>
                  </div>
                </Card>

                <section className="flex gap-2.5 rounded-lg border border-primary/20 bg-primary/5 px-3.5 py-3">
                  <ShieldCheck
                    aria-hidden="true"
                    className="mt-px size-4 shrink-0 text-primary"
                  />
                  <p className="text-[11.5px] leading-relaxed text-secondary-foreground">
                    Generated from the transcript with a no-invention prompt contract.
                    Visible only to invited participants.
                  </p>
                </section>

                <Card
                  aria-labelledby="meeting-artifacts-heading"
                  className="px-[18px] py-4"
                  data-testid="meeting-artifacts"
                  padding="none"
                >
                  <div className="mb-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <Paperclip aria-hidden="true" className="size-4 text-muted-foreground" />
                      <h2 id="meeting-artifacts-heading">Meeting artifacts</h2>
                    </div>
                    <Badge color="secondary" size="sm" variant="soft">
                      {recordings.length + (attachments?.length ?? 0)}
                    </Badge>
                  </div>

                  <div className="flex flex-col gap-4">
                    <section aria-labelledby="meeting-attachments-heading">
                      <h3
                        className="mb-2 text-xs font-bold"
                        id="meeting-attachments-heading"
                      >
                        Attachments
                      </h3>
                      {attachmentsError ? (
                        <p
                          aria-live="polite"
                          className="text-xs leading-relaxed text-destructive"
                          role="status"
                        >
                          {attachmentsError}
                        </p>
                      ) : attachments === null ? (
                        <p
                          aria-live="polite"
                          className="flex items-center gap-2 text-xs leading-relaxed text-muted-foreground"
                          role="status"
                        >
                          <RefreshCw aria-hidden="true" className="size-3 animate-spin" />
                          Loading attached files...
                        </p>
                      ) : attachments.length > 0 ? (
                        <ul className="flex list-none flex-col gap-2">
                          {attachments.map((attachment) => (
                            <li
                              className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-1 p-2.5"
                              key={attachment.id}
                            >
                              <Paperclip aria-hidden="true" className="size-4 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <a
                                  className="block break-words text-[12.5px] font-semibold"
                                  download
                                  href={`/api/meetings/${encodeURIComponent(meeting.id)}/attachments/${encodeURIComponent(attachment.id)}/download`}
                                >
                                  {attachment.filename}
                                </a>
                                <p className="mt-[3px] text-[11px] leading-snug text-muted-foreground">
                                  {formatBytes(attachment.sizeBytes)}
                                </p>
                              </div>
                              <a
                                aria-label={`Download ${attachment.filename}`}
                                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-secondary-foreground hover:text-foreground"
                                download
                                href={`/api/meetings/${encodeURIComponent(meeting.id)}/attachments/${encodeURIComponent(attachment.id)}/download`}
                              >
                                <Download aria-hidden="true" className="size-3" />
                                Download
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          No files have been attached to this meeting yet.
                        </p>
                      )}
                    </section>

                    <section
                      aria-labelledby="meeting-recordings-heading"
                      className="border-t border-border pt-3.5"
                    >
                      <h3
                        className="mb-2 text-xs font-bold"
                        id="meeting-recordings-heading"
                      >
                        Recordings
                      </h3>
                      {recordings.length > 0 ? (
                        <ul className="flex list-none flex-col gap-2">
                          {recordings.map((recording, index) => {
                            const duration = formatDuration(recording.durationSeconds);

                            return (
                              <li
                                className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-1 p-2.5"
                                key={recording.id}
                              >
                                <Play aria-hidden="true" className="size-4 shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <span className="block text-[12.5px] font-semibold">
                                    Recording {index + 1}
                                  </span>
                                  <p className="mt-[3px] text-[11px] leading-snug text-muted-foreground">
                                    {formatDateTime(recording.createdAt, timeZone)}
                                    {duration ? ` · ${duration}` : ""}
                                  </p>
                                </div>
                                <button
                                  aria-label={`Play recording ${index + 1} in the player above`}
                                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-primary"
                                  onClick={() => handleSeek(0)}
                                  type="button"
                                >
                                  <Play aria-hidden="true" className="size-3" />
                                  Play
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          No recordings are available for this meeting yet.
                        </p>
                      )}
                    </section>
                  </div>
                </Card>
              </aside>
            </div>
          </main>
        </div>
      </div>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open) {
            setIsConfirmOpen(false);
            setPendingTemplate(null);
          }
        }}
        open={canManageAiNotes && isConfirmOpen}
      >
        <AlertDialog.Popup size="sm">
          <AlertDialog.Header>
            <AlertDialog.Title>{regenerateTitle}</AlertDialog.Title>
            <AlertDialog.Description>
              This replaces the current AI notes with a freshly generated version.
            </AlertDialog.Description>
          </AlertDialog.Header>
          {aiNotes.editedAt || hasUnsavedEditorText ? (
            <p className="flex gap-2 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5 text-xs leading-relaxed text-foreground">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-warning" />
              <span>
                <strong className="font-semibold">Your manual edits will be lost.</strong>{" "}
                Download a copy first if you want to keep them.
              </span>
            </p>
          ) : null}
          <AlertDialog.Footer>
            <AlertDialog.Cancel
              appearance="ghost"
              shape="rounded"
              size="md"
              variant="secondary"
            >
              Cancel
            </AlertDialog.Cancel>
            {aiNotes.editedAt || hasUnsavedEditorText ? (
              <Button
                appearance="outline"
                nativeButton={false}
                render={<Link download href={`/api/meetings/${meeting.id}/export.md`} />}
                shape="rounded"
                size="md"
                variant="secondary"
              >
                Download .md first
              </Button>
            ) : null}
            <AlertDialog.Action
              appearance="solid"
              disabled={isRegenerating}
              onClick={() => void handleConfirmRegenerate()}
              shape="rounded"
              size="md"
              variant="primary"
            >
              {isRegenerating ? "Regenerating" : "Regenerate"}
            </AlertDialog.Action>
          </AlertDialog.Footer>
        </AlertDialog.Popup>
      </AlertDialog>
    </>
  );
}
