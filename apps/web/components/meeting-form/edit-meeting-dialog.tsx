"use client";

import { toast } from "@openmeet/ui";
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

const overlayStyle: CSSProperties = {
  background: "rgba(20,20,20,.48)",
  display: "grid",
  inset: 0,
  padding: "20px",
  placeItems: "center",
  position: "fixed",
  zIndex: 80,
};

const dialogStyle: CSSProperties = {
  background: "var(--card)",
  border: "1px solid var(--line)",
  borderRadius: "var(--r-lg)",
  boxShadow: "0 20px 60px rgba(0,0,0,.28)",
  maxHeight: "calc(100dvh - 40px)",
  maxWidth: "720px",
  overflowY: "auto",
  width: "100%",
};

const footerStyle: CSSProperties = {
  alignItems: "center",
  borderTop: "1px solid var(--line)",
  display: "flex",
  gap: "10px",
  justifyContent: "flex-end",
  padding: "16px 24px",
};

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

const primaryButtonStyle: CSSProperties = {
  ...secondaryButtonStyle,
  background: "var(--teal)",
  borderColor: "var(--teal)",
  color: "var(--teal-on)",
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
      {open && editSession ? (
        <div style={overlayStyle}>
          <form
            aria-describedby={`edit-meeting-${id}-description`}
            aria-modal="true"
            onSubmit={(event) => void submit(event)}
            role="dialog"
            style={dialogStyle}
          >
            <div style={{ padding: "22px 24px 6px" }}>
              <h2 style={{ fontSize: "18px", fontWeight: 700 }}>Edit meeting</h2>
              <p
                id={`edit-meeting-${id}-description`}
                style={{
                  color: "var(--fg2)",
                  fontSize: "13.5px",
                  lineHeight: 1.55,
                  marginTop: "7px",
                }}
              >
                Update the schedule and invitation list. Existing responses are
                preserved for people who remain invited.
              </p>
              <div style={{ marginTop: "18px" }}>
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
              </div>
            </div>
            <div style={footerStyle}>
              <button
                disabled={submitting}
                onClick={closeDialog}
                style={secondaryButtonStyle}
                type="button"
              >
                Cancel
              </button>
              <button
                disabled={recurrenceLoadError || recurrenceLoading || submitting}
                style={primaryButtonStyle}
                type="submit"
              >
                {recurrenceLoading ? "Loading..." : submitting ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
