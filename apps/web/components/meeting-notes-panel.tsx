"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
} from "react";
import { Badge, Button, Textarea, cn } from "@openmeet/ui";
import {
  FileText,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
} from "lucide-react";
import { saveMeetingNoteAction } from "@/app/meeting-notes/actions";
import { useBrowserTimeZone } from "@/lib/use-browser-time-zone";

type SaveState = "saved" | "dirty" | "saving" | "error";

interface MeetingNotesPanelProps {
  canCollapse?: boolean;
  className?: string;
  initialContentMd: string;
  initialUpdatedAt: string | null;
  isCollapsed: boolean;
  meetingId: string;
  onCollapsedChange: (isCollapsed: boolean) => void;
  userId: string;
}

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

function stateLabel(state: SaveState) {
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

function stateColor(state: SaveState) {
  switch (state) {
    case "error":
      return "destructive" as const;
    case "saving":
    case "dirty":
      return "warning" as const;
    case "saved":
      return "success" as const;
  }
}

function getDraftKey(meetingId: string, userId: string) {
  return `openmeet:note:${meetingId}:${userId}`;
}

export function MeetingNotesPanel({
  canCollapse = true,
  className,
  initialContentMd,
  initialUpdatedAt,
  isCollapsed,
  meetingId,
  onCollapsedChange,
  userId,
}: MeetingNotesPanelProps) {
  const timeZone = useBrowserTimeZone();
  const textareaId = useId();
  const draftKey = getDraftKey(meetingId, userId);
  const [contentMd, setContentMd] = useState(initialContentMd);
  const [lastSavedAt, setLastSavedAt] = useState(initialUpdatedAt);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [, startTransition] = useTransition();
  const lastSavedContentRef = useRef(initialContentMd);
  const latestContentRef = useRef(initialContentMd);
  const saveSequenceRef = useRef(0);
  const isMountedRef = useRef(false);
  const skipNextStorageSyncRef = useRef(false);
  const wordCount = contentMd.trim() ? contentMd.trim().split(/\s+/).length : 0;

  useEffect(() => {
    isMountedRef.current = true;
    const draft = window.sessionStorage.getItem(draftKey);

    if (draft !== null && draft !== latestContentRef.current) {
      latestContentRef.current = draft;
      skipNextStorageSyncRef.current = true;
      setContentMd(draft);
      setSaveState(draft === lastSavedContentRef.current ? "saved" : "dirty");
    }

    return () => {
      isMountedRef.current = false;
    };
  }, [draftKey]);

  useEffect(() => {
    if (skipNextStorageSyncRef.current) {
      skipNextStorageSyncRef.current = false;
      return;
    }

    window.sessionStorage.setItem(draftKey, contentMd);

    if (contentMd === lastSavedContentRef.current) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const contentToSave = latestContentRef.current;
      const saveSequence = saveSequenceRef.current + 1;
      saveSequenceRef.current = saveSequence;
      setSaveState("saving");

      startTransition(() => {
        void saveMeetingNoteAction({
          contentMd: contentToSave,
          meetingId,
        })
          .then((result) => {
            if (!isMountedRef.current || saveSequence !== saveSequenceRef.current) {
              return;
            }

            lastSavedContentRef.current = contentToSave;
            setLastSavedAt(result.updatedAt);
            setSaveState(
              latestContentRef.current === contentToSave ? "saved" : "dirty",
            );
          })
          .catch(() => {
            if (isMountedRef.current && saveSequence === saveSequenceRef.current) {
              setSaveState("error");
            }
          });
      });
    }, 1500);

    return () => window.clearTimeout(timeoutId);
  }, [contentMd, draftKey, meetingId, startTransition]);

  function handleContentChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const nextContent = event.target.value;
    latestContentRef.current = nextContent;
    setContentMd(nextContent);
    setSaveState(
      nextContent === lastSavedContentRef.current ? "saved" : "dirty",
    );
  }

  if (isCollapsed) {
    return (
      <aside
        aria-label="Collapsed meeting notes"
        className={cn("portal-rough-notes-collapsed", className)}
      >
        <Button
          appearance="ghost"
          aria-label="Expand notes"
          iconOnly
          onClick={() => onCollapsedChange(false)}
          size="sm"
          startIcon={<PanelRightOpen className="size-4" />}
          title="Expand notes"
          type="button"
          variant="secondary"
        />
        <div className="flex min-w-0 items-center gap-2 xl:flex-col">
          <FileText className="size-4 text-secondary-foreground" />
          <span className="truncate text-sm font-medium text-secondary-foreground xl:sr-only">
            My notes
          </span>
        </div>
        <Badge color={stateColor(saveState)} size="sm" variant="dot">
          {stateLabel(saveState)}
        </Badge>
      </aside>
    );
  }

  return (
    <aside
      aria-labelledby={`${textareaId}-heading`}
      className={cn("portal-rough-notes-panel", className)}
    >
      <div className="portal-rough-notes-header">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-secondary-foreground" />
            <h2
              className="truncate text-base font-semibold text-foreground"
              id={`${textareaId}-heading`}
            >
              My notes
            </h2>
          </div>
          <p className="mt-1 text-sm text-secondary-foreground">
            Markdown-friendly rough notes
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge color={stateColor(saveState)} size="sm" variant="dot">
            {stateLabel(saveState)}
          </Badge>
          {canCollapse ? (
            <Button
              appearance="ghost"
              aria-label="Collapse notes"
              iconOnly
              onClick={() => onCollapsedChange(true)}
              size="sm"
              startIcon={<PanelRightClose className="size-4" />}
              title="Collapse notes"
              type="button"
              variant="secondary"
            />
          ) : null}
        </div>
      </div>

      <Textarea
        aria-describedby={`${textareaId}-meta`}
        aria-labelledby={`${textareaId}-heading`}
        className="portal-rough-notes-textarea"
        hasOutline={false}
        id={textareaId}
        onChange={handleContentChange}
        placeholder={"- Decisions\n- Follow-ups\n- Questions"}
        spellCheck
        value={contentMd}
      />

      <div
        className="portal-rough-notes-footer"
        id={`${textareaId}-meta`}
      >
        <span>
          {wordCount} {wordCount === 1 ? "word" : "words"} / {contentMd.length} chars
        </span>
        <span className="inline-flex items-center gap-1">
          {saveState === "saving" ? <RefreshCw className="size-3 animate-spin" /> : null}
          {saveState === "saved"
            ? `Saved ${formatSavedAt(lastSavedAt, timeZone)}`
            : stateLabel(saveState)}
        </span>
      </div>
    </aside>
  );
}
