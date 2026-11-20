"use client";

import { Button, Dialog, toast } from "@openmeet/ui";
import { Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  buildMeetingEditRequest,
  createMeetingEditFormDraft,
  MeetingCreateRequestError,
  MeetingForm,
  MeetingFormValidationError,
  patchMeetingEditRequest,
  uploadMeetingAttachments,
  type MeetingFormDraft,
  type MeetingFormErrors,
} from "@/components/meeting-form/meeting-form";
import type {
  CalendarDirectoryUser,
  CalendarFeedEvent,
} from "@/lib/calendar/types";
import type { MeetingSummary } from "@/lib/meeting-summaries";

function browserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

const secondaryButtonStyle: CSSProperties = {
  alignItems: "center",
  background: "var(--card)",
  border: "1px solid var(--line2)",
  borderRadius: "var(--r-md)",
  color: "var(--fg)",
  cursor: "pointer",
  display: "inline-flex",
  fontSize: "13.5px",
  fontWeight: 600,
  height: "40px",
  padding: "0 16px",
};

interface CalendarEventsResponse {
  events?: CalendarFeedEvent[];
}

export interface EditMeetingPasscode {
  passcode: string | null;
  passcodeRequired: boolean;
}

function createEditDraft(
  meeting: MeetingSummary,
  timeZone: string,
  passcode: EditMeetingPasscode | undefined,
  recurrence?: CalendarFeedEvent["extendedProps"],
) {
  return createMeetingEditFormDraft(
    {
      agenda: meeting.agenda,
      durationMinutes: meeting.durationMinutes,
      invites: meeting.invites,
      meetingType: meeting.meetingType,
      passcode: passcode?.passcode ?? null,
      // Left undefined when the caller has no passcode state to seed, which
      // keeps the meeting's stored passcode untouched on save.
      passcodeRequired: passcode?.passcodeRequired,
      recurrenceByWeekday: recurrence?.recurrenceByWeekday,
      recurrenceCount: recurrence?.recurrenceCount,
      recurrenceFreq: recurrence?.recurrenceFreq,
      recurrenceInterval: recurrence?.recurrenceInterval,
      recurrenceUntil: recurrence?.recurrenceUntil,
      scheduledAt: meeting.scheduledAt!,
      scheduledTimeZone: meeting.scheduledTimeZone,
      title: meeting.title,
    },
    timeZone,
  );
}

export function EditMeetingDialog({
  accessDetails,
  className,
  currentUserId,
  directory,
  meeting,
  onOpenChange,
  open: openProp,
  trigger,
  triggerLabel = "Edit",
  triggerStyle,
}: {
  accessDetails?: EditMeetingPasscode;
  className?: string;
  currentUserId: string;
  directory: CalendarDirectoryUser[];
  meeting: MeetingSummary;
  onOpenChange?: (open: boolean) => void;
  open?: boolean;
  trigger?: ReactNode;
  triggerLabel?: string;
  triggerStyle?: CSSProperties;
}) {
  const [editSession, setEditSession] = useState<{
    calendarEventId: string | null;
    draft: MeetingFormDraft;
    expectedVersion: number;
  } | null>(null);
  const [errors, setErrors] = useState<MeetingFormErrors>({});
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [recurrenceLoadError, setRecurrenceLoadError] = useState(false);
  const [recurrenceLoading, setRecurrenceLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const id = useId();
  const recurrenceRequestId = useRef(0);
  const router = useRouter();
  const open = openProp ?? uncontrolledOpen;
  const isControlled = openProp !== undefined;

  function setDialogOpen(nextOpen: boolean) {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  }

  useEffect(() => {
    if (isControlled && open && !editSession) {
      openDialog();
    }
  }, [editSession, isControlled, open]);

  // The form is disabled while recurrence details load, so the title cannot take
  // autofocus on open. Move focus to it once the fields become editable.
  const formReady = Boolean(open && editSession && !recurrenceLoading);
  useEffect(() => {
    if (!formReady) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      document.getElementById(`edit-meeting-${id}-title`)?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [formReady, id]);

  function openDialog() {
    const meetingScheduledAt = meeting.scheduledAt;
    if (!meetingScheduledAt) {
      return;
    }

    const timeZone = browserTimeZone();
    const requestId = recurrenceRequestId.current + 1;
    recurrenceRequestId.current = requestId;
    setEditSession({
      calendarEventId: null,
      draft: createEditDraft(meeting, timeZone, accessDetails),
      expectedVersion: meeting.version,
    });
    setErrors({});
    setRecurrenceLoadError(false);
    setRecurrenceLoading(true);
    setDialogOpen(true);

    void (async () => {
      const scheduledAt = new Date(meetingScheduledAt);
      if (!Number.isFinite(scheduledAt.getTime())) {
        if (recurrenceRequestId.current === requestId) {
          setErrors({ form: "Could not load recurrence information for this meeting." });
          setRecurrenceLoadError(true);
          setRecurrenceLoading(false);
        }
        return;
      }

      const rangeStart = new Date(scheduledAt.getTime() - 24 * 60 * 60 * 1_000);
      const rangeEnd = new Date(scheduledAt.getTime() + 24 * 60 * 60 * 1_000);

      try {
        const response = await fetch(
          `/api/calendar/events?${new URLSearchParams({
            end: rangeEnd.toISOString(),
            start: rangeStart.toISOString(),
          })}`,
          {
            cache: "no-store",
            headers: { Accept: "application/json" },
          },
        );
        if (!response.ok) {
          throw new Error("Could not load recurrence information for this meeting.");
        }

        const body = (await response.json()) as CalendarEventsResponse;
        if (!Array.isArray(body.events)) {
          throw new Error("Could not load recurrence information for this meeting.");
        }

        const calendarEvent = body.events.find(
          (event) => event.extendedProps.meetingId === meeting.id,
        );
        if (recurrenceRequestId.current !== requestId) {
          return;
        }

        if (calendarEvent) {
          setEditSession((current) => current
            ? {
                ...current,
                calendarEventId: calendarEvent.extendedProps.eventId,
                draft: createEditDraft(
                  meeting,
                  timeZone,
                  accessDetails,
                  calendarEvent.extendedProps,
                ),
              }
            : current);
        }
      } catch {
        if (recurrenceRequestId.current !== requestId) {
          return;
        }
        setErrors({ form: "Could not load recurrence information for this meeting." });
        setRecurrenceLoadError(true);
      } finally {
        if (recurrenceRequestId.current === requestId) {
          setRecurrenceLoading(false);
        }
      }
    })();
  }

  function closeDialog() {
    if (submitting) {
      return;
    }

    recurrenceRequestId.current += 1;
    setDialogOpen(false);
    setEditSession(null);
    setErrors({});
    setRecurrenceLoadError(false);
    setRecurrenceLoading(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editSession || recurrenceLoadError || recurrenceLoading || submitting) {
      return;
    }

    let request;
    try {
      request = buildMeetingEditRequest(
        editSession.draft,
        editSession.expectedVersion,
      );
    } catch (error) {
      if (error instanceof MeetingFormValidationError) {
        setErrors({ [error.field]: error.message });
      } else {
        setErrors({ form: "Review the meeting details and try again." });
      }
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await patchMeetingEditRequest(
        meeting.id,
        request,
        editSession.calendarEventId,
      );
      if (editSession.draft.attachmentFiles.length > 0) {
        try {
          const uploadedCount = await uploadMeetingAttachments(
            meeting.id,
            editSession.draft.attachmentFiles,
          );
          toast.success(
            `Meeting updated and ${uploadedCount} attachment${uploadedCount === 1 ? "" : "s"} added.`,
          );
        } catch (error) {
          setEditSession((current) => current
            ? { ...current, expectedVersion: result.version }
            : current);
          setErrors({
            form:
              error instanceof Error
                ? `Meeting updated, but attachments could not be uploaded: ${error.message}`
                : "Meeting updated, but attachments could not be uploaded. Try again.",
          });
          return;
        }
      }
      setDialogOpen(false);
      setEditSession(null);
      if (editSession.draft.attachmentFiles.length === 0) {
        toast.success(result.noOp ? "Meeting is already up to date." : "Meeting updated.");
      }
      router.refresh();
    } catch (error) {
      const message =
        error instanceof MeetingCreateRequestError || error instanceof Error
          ? error.message
          : "Meeting could not be updated.";
      setErrors({ form: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {trigger ? (
        <span className="contents" onClick={openDialog}>
          {trigger}
        </span>
      ) : !isControlled ? (
        <button
          className={className}
          onClick={openDialog}
          style={triggerStyle ?? secondaryButtonStyle}
          type="button"
        >
          <Pencil aria-hidden="true" size={14} />
          {triggerLabel}
        </button>
      ) : null}
      <Dialog
        disablePointerDismissal
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            closeDialog();
          }
        }}
        open={Boolean(open && editSession)}
      >
        <Dialog.Popup
          initialFocus={false}
          layout="sectioned"
          size="form"
        >
          {editSession ? (
            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={(event) => void submit(event)}
            >
              <Dialog.Header>
                <Dialog.HeaderContent>
                  <Dialog.Title>Edit meeting</Dialog.Title>
                  <Dialog.Description id={`edit-meeting-${id}-description`}>
                    People who stay invited keep their responses.
                  </Dialog.Description>
                </Dialog.HeaderContent>
              </Dialog.Header>
              <Dialog.Body>
                <MeetingForm
                  currentUserId={currentUserId}
                  directory={directory}
                  disabled={recurrenceLoadError || recurrenceLoading || submitting}
                  draft={editSession.draft}
                  editedMeetingId={meeting.id}
                  errors={errors}
                  idPrefix={`edit-meeting-${id}`}
                  mode="edit"
                  onChange={(nextDraft) => {
                    setEditSession((current) => current
                      ? { ...current, draft: nextDraft }
                      : current);
                    setErrors({});
                  }}
                />
              </Dialog.Body>
              <Dialog.Footer layout="horizontal">
                {recurrenceLoading ? (
                  <p
                    aria-live="polite"
                    className="text-xs text-muted-foreground sm:me-auto"
                  >
                    Loading meeting details…
                  </p>
                ) : (
                  <Dialog.SubmitHint>Save with</Dialog.SubmitHint>
                )}
                <Button
                  appearance="ghost"
                  className="rounded-xl text-muted-foreground hover:text-foreground"
                  disabled={submitting}
                  onClick={closeDialog}
                  type="button"
                  variant="secondary"
                >
                  Cancel
                </Button>
                <Button
                  className="rounded-xl"
                  disabled={recurrenceLoadError || recurrenceLoading || submitting}
                  loading={submitting}
                  type="submit"
                >
                  {recurrenceLoading ? "Loading..." : submitting ? "Saving..." : "Save changes"}
                </Button>
              </Dialog.Footer>
            </form>
          ) : null}
        </Dialog.Popup>
      </Dialog>
    </>
  );
}
