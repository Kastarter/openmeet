"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
} from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import {
  Badge,
  Button,
  Checkbox,
  EmptyState,
  Textarea,
  cn,
} from "@openmeet/ui";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Circle,
  Download,
  FileText,
  ListChecks,
  Pencil,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { saveEnhancedNotesAction } from "@/app/enhanced-notes/actions";
import { useConfirmDialog } from "@/components/confirm-dialog";
import { pipeTablesToBullets } from "@/lib/markdown";
import {
  resolveNotesTemplateFromOptions,
  type StructuredNotesTemplate,
} from "@/lib/ai/templates";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";

export type AiNotesStatus = "pending" | "running" | "done" | "failed";

export interface AiActionItem {
  due?: string;
  item: string;
  owner?: string;
}

export interface AiNotesPayload {
  actionItems: AiActionItem[];
  contentMd: string;
  editedAt: string | null;
  editedByName: string | null;
  error: string | null;
  generatedTemplate: string | null;
  notesTemplate: string;
  preferredLanguage: "ar" | "en" | "und";
  provider: string | null;
  status: AiNotesStatus | null;
  summaryMd: string;
  transcriptCreatedAt: string | null;
  transcriptProvider: string | null;
  transcriptText: string;
  updatedAt: string | null;
  version: number;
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

interface AiNotesSectionProps {
  canManageAiNotes: boolean;
  className?: string;
  hasRecording: boolean;
  initialAiNotes: AiNotesPayload;
  meetingId: string;
  templateOptions: StructuredNotesTemplate[];
}

function statusLabel(status: AiNotesStatus | null) {
  switch (status) {
    case "done":
      return "Ready";
    case "failed":
      return "Failed";
    case "pending":
      return "Queued";
    case "running":
      return "Generating";
    default:
      return "Not generated";
  }
}

function statusColor(status: AiNotesStatus | null) {
  switch (status) {
    case "done":
      return "success" as const;
    case "failed":
      return "destructive" as const;
    case "pending":
    case "running":
      return "warning" as const;
    default:
      return "secondary" as const;
  }
}

function formatTimestamp(value: string | null, timeZone: string) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone,
    timeStyle: "short",
  }).format(new Date(value));
}

type EditSaveState = "saved" | "dirty" | "saving" | "error";

function formatSavedAt(value: string | null, timeZone: string) {
  if (!value) {
    return "Not saved yet";
  }

  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(new Date(value));
}

function editSaveLabel(state: EditSaveState) {
  switch (state) {
    case "dirty":
      return "Unsaved";
    case "error":
      return "Save failed";
    case "saving":
      return "Saving...";
    case "saved":
      return "Saved";
  }
}

function editSaveColor(state: EditSaveState) {
  switch (state) {
    case "error":
      return "destructive" as const;
    case "dirty":
    case "saving":
      return "warning" as const;
    case "saved":
      return "success" as const;
  }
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
  return (
    <div
      className="prose prose-sm max-w-none text-foreground prose-headings:text-foreground prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground"
      dir="auto"
      lang={preferredLanguage}
    >
      <ReactMarkdown>{pipeTablesToBullets(children)}</ReactMarkdown>
    </div>
  );
}

type LifecycleStepState = "active" | "complete" | "failed" | "pending";

function lifecycleStepClass(state: LifecycleStepState) {
  switch (state) {
    case "active":
      return "border-primary/40 bg-primary/10 text-primary";
    case "complete":
      return "border-success/30 bg-success/10 text-success";
    case "failed":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    case "pending":
      return "border-border-subtle bg-surface-1 text-secondary-foreground";
  }
}

function LifecycleIcon({ state }: { state: LifecycleStepState }) {
  if (state === "complete") {
    return <CheckCircle2 className="size-4" />;
  }

  if (state === "failed") {
    return <AlertCircle className="size-4" />;
  }

  if (state === "active") {
    return <RefreshCw className="size-4 animate-spin" />;
  }

  return <Circle className="size-4" />;
}

function buildLifecycleSteps({
  aiNotes,
  canManageAiNotes,
  hasRecording,
}: {
  aiNotes: AiNotesPayload;
  canManageAiNotes: boolean;
  hasRecording: boolean;
}) {
  const hasTranscript = Boolean(aiNotes.transcriptCreatedAt || aiNotes.transcriptText);
  const hasNotesSource = hasRecording || hasTranscript;
  const isDone = aiNotes.status === "done";
  const isFailed = aiNotes.status === "failed";
  const isProcessing = aiNotes.status === "pending" || aiNotes.status === "running";

  return [
    {
      description: hasRecording
        ? "A meeting recording is ready."
        : hasTranscript
          ? "A live caption transcript is ready."
          : "Record the meeting or keep live captions on before AI notes can run.",
      label: hasRecording ? "Recording uploaded" : "Caption transcript",
      state: hasNotesSource ? "complete" : "pending",
    },
    {
      description: hasTranscript
        ? "Transcript is available."
        : "Speech is converted into text first.",
      label: "Transcribing",
      state: !hasNotesSource
        ? "pending"
        : isFailed && !hasTranscript
          ? "failed"
          : hasTranscript || isDone
            ? "complete"
            : isProcessing
              ? "active"
              : "pending",
    },
    {
      description: isDone
        ? "Structured notes have been written."
        : "The transcript is turned into summary, notes, and actions.",
      label: "Generating notes",
      state: !hasTranscript
        ? "pending"
        : isFailed
          ? "failed"
          : isDone
            ? "complete"
            : isProcessing
              ? "active"
              : "pending",
    },
    {
      description: isFailed
        ? canManageAiNotes
          ? "Try again from the action above."
          : "The meeting organizer can retry generation."
        : isDone
          ? "Summary and action items are ready."
          : "Ready notes will appear here.",
      label: isFailed ? "Failed" : "Ready",
      state: isFailed ? "failed" : isDone ? "complete" : "pending",
    },
  ] satisfies Array<{
    description: string;
    label: string;
    state: LifecycleStepState;
  }>;
}

function AiNotesLifecycle({
  aiNotes,
  canManageAiNotes,
  hasRecording,
}: {
  aiNotes: AiNotesPayload;
  canManageAiNotes: boolean;
  hasRecording: boolean;
}) {
  const steps = buildLifecycleSteps({ aiNotes, canManageAiNotes, hasRecording });

  return (
    <ol className="portal-ai-lifecycle">
      {steps.map((step) => (
        <li
          className={cn("portal-ai-lifecycle-step", lifecycleStepClass(step.state))}
          key={step.label}
        >
          <div className="portal-ai-lifecycle-step-head">
            <LifecycleIcon state={step.state} />
            <span>{step.label}</span>
          </div>
          <p className="portal-ai-lifecycle-step-copy">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

export function AiNotesSection({
  canManageAiNotes,
  className,
  hasRecording,
  initialAiNotes,
  meetingId,
  templateOptions,
		}: AiNotesSectionProps) {
	  const router = useRouter();
	  const timeZone = useBrowserTimeZone();
	  const notesEditorId = useId();
	  const [aiNotes, setAiNotes] = useState(initialAiNotes);
	  const [confirm, confirmElement] = useConfirmDialog();
	  const [isRequesting, setIsRequesting] = useState(false);
	  const [isEditingNotes, setIsEditingNotes] = useState(false);
	  const [isTemplateSaving, setIsTemplateSaving] = useState(false);
	  const [editableContentMd, setEditableContentMd] = useState(initialAiNotes.contentMd);
	  const [editSavedAt, setEditSavedAt] = useState(
	    initialAiNotes.editedAt ?? initialAiNotes.updatedAt,
	  );
	  const [editSaveState, setEditSaveState] = useState<EditSaveState>("saved");
	  const [editSaveError, setEditSaveError] = useState<string | null>(null);
	  const [requestError, setRequestError] = useState<string | null>(null);
	  const [templateError, setTemplateError] = useState<string | null>(null);
		  const [selectedTemplate, setSelectedTemplate] = useState<string>(
		    initialAiNotes.notesTemplate,
		  );
	  const [, startEditSaveTransition] = useTransition();
	  const isMountedRef = useRef(false);
	  const latestEditContentRef = useRef(initialAiNotes.contentMd);
	  const lastSavedContentRef = useRef(initialAiNotes.contentMd);
	  const editSaveSequenceRef = useRef(0);
	  const editVersionRef = useRef(initialAiNotes.version);
	  const editConflictRef = useRef(false);
	  const refreshedTerminalStateRef = useRef<string | null>(null);
		  const isProcessing = aiNotes.status === "pending" || aiNotes.status === "running";
	  const hasTranscript = Boolean(aiNotes.transcriptCreatedAt || aiNotes.transcriptText);
	  const hasNotesSource = hasRecording || hasTranscript;
	  const updatedAt = formatTimestamp(aiNotes.updatedAt, timeZone);
	  const editableWordCount = editableContentMd.trim()
	    ? editableContentMd.trim().split(/\s+/).length
	    : 0;
	  const selectedTemplateDetails = resolveNotesTemplateFromOptions(
	    selectedTemplate,
	    templateOptions,
	  );
	  const generatedTemplateDetails = aiNotes.generatedTemplate
	    ? resolveNotesTemplateFromOptions(aiNotes.generatedTemplate, templateOptions)
	    : null;
  const isGeneratedWithSelectedTemplate =
    !aiNotes.generatedTemplate || aiNotes.generatedTemplate === selectedTemplate;
  const generateButtonLabel =
	    aiNotes.status === "done" && !isGeneratedWithSelectedTemplate
	      ? `Regenerate with ${selectedTemplateDetails.label}`
	      : aiNotes.status === "done"
	        ? "Regenerate"
	        : "Generate AI notes";

	  useEffect(() => {
	    isMountedRef.current = true;

	    return () => {
	      isMountedRef.current = false;
	    };
	  }, []);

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
	          meetingId,
	        })
	          .then((result) => {
	            if (
	              !isMountedRef.current ||
	              saveSequence !== editSaveSequenceRef.current
	            ) {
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
	            if (
	              !isMountedRef.current ||
	              saveSequence !== editSaveSequenceRef.current
	            ) {
	              return;
	            }

	            const message =
	              error instanceof Error ? error.message : "Enhanced notes save failed";
	            setEditSaveError(message);
	            setEditSaveState("error");
	          });
	      });
	    }, 1500);

	    return () => window.clearTimeout(timeoutId);
  }, [canManageAiNotes, editableContentMd, meetingId, startEditSaveTransition]);

  useEffect(() => {
    if (!isProcessing) {
      return;
    }

    let isCancelled = false;

    async function poll() {
      try {
        const response = await fetch(`/api/meetings/${meetingId}/process`, {
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as ApiState;

        if (isCancelled) {
          return;
        }

		        const nextState = normalizeApiState(data, templateOptions);
	        setAiNotes(nextState);
	        if (!isEditingNotes) {
	          resetEditorFromNotes(nextState);
	        }

        if (
          (nextState.status === "done" || nextState.status === "failed") &&
          refreshedTerminalStateRef.current !== nextState.status
        ) {
          refreshedTerminalStateRef.current = nextState.status;
          router.refresh();
        }
      } catch {
        // Polling is best-effort; explicit button errors are shown separately.
      }
    }

    void poll();
    const intervalId = window.setInterval(() => void poll(), 5000);

    return () => {
      isCancelled = true;
      window.clearInterval(intervalId);
    };
		  }, [isEditingNotes, isProcessing, meetingId, router, templateOptions]);

	  async function handleTemplateChange(value: string) {
	    if (!canManageAiNotes) {
	      return;
	    }

	    const nextTemplate = templateOptions.find(
	      (template) => template.key === value && template.selectable,
	    );

	    if (!nextTemplate) {
	      return;
	    }

    setSelectedTemplate(value);
    setTemplateError(null);
    setAiNotes((current) => ({
      ...current,
      notesTemplate: value,
    }));
    setIsTemplateSaving(true);

    try {
      const response = await fetch(`/api/meetings/${meetingId}/process`, {
        body: JSON.stringify({ template: value }),
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        method: "PATCH",
      });
      const data = (await response.json()) as ApiState & { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? `Template update failed with HTTP ${response.status}`);
      }

		      const nextState = normalizeApiState(data, templateOptions);
	      setAiNotes(nextState);
	      if (!isEditingNotes) {
	        resetEditorFromNotes(nextState);
	      }
	      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Template update failed";
      setTemplateError(message);
    } finally {
      setIsTemplateSaving(false);
	    }
	  }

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

	  async function handleGenerate() {
	    if (!canManageAiNotes) {
	      return;
	    }

	    const hasUnsavedEditorText =
	      isEditingNotes && editableContentMd !== lastSavedContentRef.current;

	    if (
	      (aiNotes.editedAt || hasUnsavedEditorText) &&
	      !(await confirm({
	        confirmLabel: "Regenerate",
	        description: "New AI notes replace the edits you made to these notes.",
	        destructive: true,
	        title: "Replace your edits?",
	      }))
	    ) {
	      return;
	    }

    editSaveSequenceRef.current += 1;
    resetEditorFromNotes(aiNotes);
    setIsEditingNotes(false);
	    setIsRequesting(true);
	    setRequestError(null);
	    setAiNotes((current) => ({
      ...current,
      error: null,
      notesTemplate: selectedTemplate,
      status: "running",
    }));

    try {
      const response = await fetch(`/api/meetings/${meetingId}/process`, {
        body: JSON.stringify({ template: selectedTemplate }),
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const data = (await response.json()) as ApiState & { error?: string };

      if (!response.ok) {
        const message = data.error ?? `AI processing failed with HTTP ${response.status}`;

        if (response.status === 429) {
          setRequestError(message);
          setAiNotes(aiNotes);
          return;
        }

        throw new Error(message);
      }

		      const nextState = normalizeApiState(data, templateOptions);
	      resetEditorFromNotes(nextState);
	      setAiNotes(nextState);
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
      setIsRequesting(false);
    }
  }

  return (
    <section
      aria-labelledby="ai-notes-heading"
      className={cn(
        "grid gap-4 rounded-lg border border-border-subtle bg-card p-4 shadow-sm",
        className,
      )}
      id="ai-notes"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-secondary-foreground" />
            <h2 className="text-base font-semibold text-foreground" id="ai-notes-heading">
              AI Notes
            </h2>
          </div>
	          <p className="mt-1 text-sm text-secondary-foreground">
	            {updatedAt
	              ? `Updated ${updatedAt}${generatedTemplateDetails ? ` with ${generatedTemplateDetails.label}` : ""}`
	              : "Generated from transcript and rough notes"}
	          </p>
        </div>
	        <div className="flex flex-wrap items-center gap-2">
	          <Badge color={statusColor(aiNotes.status)} size="sm" variant="dot">
	            {statusLabel(aiNotes.status)}
	          </Badge>
	          {aiNotes.editedAt && aiNotes.editedByName ? (
	            <Badge color="secondary" size="sm" variant="soft">
	              Edited by {aiNotes.editedByName}
	            </Badge>
	          ) : null}
	          {aiNotes.status === "done" ? (
	            <Button
	              appearance="outline"
	              nativeButton={false}
	              render={<a download href={`/api/meetings/${meetingId}/export.md`} />}
	              size="sm"
	              startIcon={<Download className="size-4" />}
	              variant="secondary"
	            >
	              Download .md
	            </Button>
	          ) : null}
	          {canManageAiNotes ? (
	            <Button
	              appearance="outline"
	              disabled={!hasNotesSource || isProcessing || isTemplateSaving}
              loading={isRequesting || isProcessing || isTemplateSaving}
              onClick={handleGenerate}
              size="md"
              startIcon={
                isRequesting || isProcessing ? (
                  <RefreshCw className="size-4 animate-spin" />
                ) : (
                  <Sparkles className="size-4" />
                )
	              }
              type="button"
              variant="secondary"
            >
              {generateButtonLabel}
            </Button>
	          ) : null}
        </div>
      </div>

      <div
        className="grid gap-2 rounded-lg border border-border-subtle bg-surface-1 px-3 py-3"
        data-testid={!canManageAiNotes ? "ai-notes-read-only" : undefined}
      >
        {canManageAiNotes ? (
          <label
            className="text-sm font-medium text-foreground"
            htmlFor={`notes-template-${meetingId}`}
          >
            Notes template
          </label>
        ) : (
          <p className="text-sm font-medium text-foreground">Notes template</p>
        )}
        {canManageAiNotes ? (
          <select
            className="min-h-11 w-full rounded-lg border border-border-subtle bg-card px-3 py-2 text-sm text-foreground outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            disabled={isProcessing || isRequesting || isTemplateSaving}
            id={`notes-template-${meetingId}`}
            onChange={(event) => void handleTemplateChange(event.currentTarget.value)}
            value={selectedTemplate}
          >
	            {templateOptions.map((template) => (
	              <option
	                disabled={!template.selectable && template.key !== selectedTemplate}
	                key={template.key}
	                value={template.key}
	              >
	                {template.label}
	              </option>
            ))}
          </select>
        ) : (
          <p className="text-sm font-semibold text-foreground">
            {selectedTemplateDetails.label}
          </p>
        )}
        <p className="text-sm leading-5 text-secondary-foreground">
          {selectedTemplateDetails.description}
        </p>
        {!canManageAiNotes ? (
          <p className="text-sm leading-5 text-secondary-foreground">
            Shared AI notes are read-only for participants. The meeting organizer can edit,
            regenerate, or change the template.
          </p>
        ) : null}
        {aiNotes.status === "done" && !isGeneratedWithSelectedTemplate ? (
          <p className="text-sm font-medium text-primary">
            Current notes use {generatedTemplateDetails?.label ?? "another template"}.
          </p>
        ) : null}
      </div>
      <AiNotesLifecycle
        aiNotes={aiNotes}
        canManageAiNotes={canManageAiNotes}
        hasRecording={hasRecording}
      />

	      {!hasNotesSource ? (
	        <div className="rounded-lg border border-dashed border-border-subtle bg-surface-1 px-4 py-6">
	          <EmptyState
	            description="A recording or live caption transcript is required before notes can be generated."
	            headingLevel={3}
	            icon={<FileText className="size-5" />}
	            media="featured-icon"
	            pattern="none"
	            size="sm"
	            title="No transcript yet"
	          />
	        </div>
	      ) : null}

      {templateError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {templateError}
        </div>
      ) : null}

      {requestError || aiNotes.error ? (
        <div
          aria-live="polite"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          role="status"
        >
          {requestError ?? aiNotes.error}
        </div>
      ) : null}

	      {isProcessing ? (
	        <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-1 px-3 py-3 text-sm text-secondary-foreground">
	          <RefreshCw className="size-4 animate-spin" />
	          Building polished notes from the transcript
	        </div>
	      ) : null}

      {aiNotes.status === "done" ? (
        <div className="grid gap-4">
          <section aria-label="AI summary" className="grid gap-2">
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-secondary-foreground" />
              <h3 className="text-sm font-semibold text-foreground">Summary</h3>
            </div>
            <MarkdownBlock preferredLanguage={aiNotes.preferredLanguage}>
              {aiNotes.summaryMd}
            </MarkdownBlock>
          </section>

	          <section aria-label="AI structured notes" className="grid gap-2">
	            <div className="flex flex-wrap items-center justify-between gap-2">
	              <div className="flex items-center gap-2">
	                <ListChecks className="size-4 text-secondary-foreground" />
	                <h3 className="text-sm font-semibold text-foreground">Notes</h3>
	              </div>
	              <div className="flex flex-wrap items-center gap-2">
	                {isEditingNotes ? (
	                  <Badge color={editSaveColor(editSaveState)} size="sm" variant="dot">
	                    {editSaveLabel(editSaveState)}
	                  </Badge>
	                ) : null}
	                {canManageAiNotes ? (
	                  <Button
	                    appearance="outline"
	                    aria-pressed={isEditingNotes}
	                    onClick={() => setIsEditingNotes((current) => !current)}
	                    size="sm"
	                    startIcon={<Pencil className="size-4" />}
	                    type="button"
	                    variant="secondary"
	                  >
	                    {isEditingNotes ? "Preview" : "Edit"}
	                  </Button>
	                ) : null}
	              </div>
	            </div>
	            {isEditingNotes ? (
	              <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface-1">
	                <Textarea
	                  aria-describedby={`${notesEditorId}-meta`}
	                  aria-label="Edit AI notes"
	                  className="min-h-72 resize-y rounded-none border-0 bg-transparent px-4 py-3 font-mono text-sm leading-6 text-foreground outline-none placeholder:text-secondary-foreground focus:ring-0"
	                  dir="auto"
	                  hasOutline={false}
	                  id={notesEditorId}
	                  lang={aiNotes.preferredLanguage}
	                  onChange={handleEditContentChange}
	                  spellCheck
	                  value={editableContentMd}
	                />
	                <div
	                  className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle px-4 py-3 text-xs text-secondary-foreground"
	                  id={`${notesEditorId}-meta`}
	                >
	                  <span>
	                    {editableWordCount}{" "}
	                    {editableWordCount === 1 ? "word" : "words"} /{" "}
	                    {editableContentMd.length} chars
	                  </span>
	                  <span className="inline-flex items-center gap-1">
	                    {editSaveState === "saving" ? (
	                      <RefreshCw className="size-3 animate-spin" />
	                    ) : null}
	                    {editSaveState === "saved"
	                      ? `Saved ${formatSavedAt(editSavedAt, timeZone)}`
	                      : editSaveLabel(editSaveState)}
	                  </span>
	                </div>
	              </div>
	            ) : (
	              <MarkdownBlock preferredLanguage={aiNotes.preferredLanguage}>
	                {editableContentMd}
	              </MarkdownBlock>
	            )}
	            {editSaveError ? (
	              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
	                {editSaveError}
	              </div>
	            ) : null}
	          </section>

          <section aria-label="AI action items" className="grid gap-2">
            <div className="flex items-center gap-2">
              <CheckSquare className="size-4 text-secondary-foreground" />
              <h3 className="text-sm font-semibold text-foreground">Action items</h3>
            </div>
            {aiNotes.actionItems.length > 0 ? (
              <ul
                className="grid gap-2"
                dir="auto"
                lang={aiNotes.preferredLanguage}
              >
                {aiNotes.actionItems.map((actionItem, index) => (
                  <li
                    className="flex items-start gap-3 rounded-lg border border-border-subtle bg-surface-1 px-3 py-2 text-sm text-foreground"
                    key={`${actionItem.item}-${index}`}
                  >
                    <Checkbox
                      aria-label={`Action item ${index + 1}`}
                      className="mt-0.5"
                      disabled
                      size="sm"
                    />
                    <span className="min-w-0">
                      <span className="font-medium">{actionItem.item}</span>
                      {actionItem.owner || actionItem.due ? (
                        <span className="block text-secondary-foreground">
                          {[actionItem.owner, actionItem.due].filter(Boolean).join(" - ")}
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-secondary-foreground">No action items found.</p>
            )}
          </section>

          {aiNotes.transcriptText ? (
            <details className="rounded-lg border border-border-subtle bg-surface-1 px-3 py-2">
              <summary className="cursor-pointer text-sm font-medium text-foreground">
                <span className="inline-flex items-center gap-2">
                  <span>Transcript </span>
                  {aiNotes.transcriptProvider ? (
                    <span className="rounded-full border border-border-subtle bg-card px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      {aiNotes.transcriptProvider}
                    </span>
                  ) : null}
                </span>
              </summary>
              <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-card p-3 text-sm leading-6 text-foreground">{aiNotes.transcriptText}</pre>
            </details>
          ) : null}
        </div>
      ) : null}
      {confirmElement}
    </section>
  );
}
