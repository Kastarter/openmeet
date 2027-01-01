"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, cn, toast } from "@openmeet/ui";
import {
  Clock,
  LoaderCircle,
  Mail,
  RefreshCw,
  Send,
  ShieldAlert,
} from "lucide-react";
import {
  useCallSession,
  type CallConnectionFailure,
  type MeetingDeviceLabels,
} from "@/components/call-session-provider";
import {
  collectMeetingSupportDiagnostics,
  createMeetingSupportSubmission,
  meetingFeedbackEndpoint,
  type MeetingFeedbackSubmission,
} from "@/lib/meeting-feedback";
import { SUPPORT_EMAIL } from "@/lib/support-contact";

interface MeetingCallEmbedProps {
  aiNotesDefaultEnabled: boolean;
  canPublishCaptions: boolean;
  canRecord: boolean;
  captionUiLanguage: "ar" | "en";
  className?: string;
  devices: MeetingDeviceLabels;
  displayName: string;
  email: string;
  isHost: boolean;
  lobbyEnabled: boolean;
  meetingId: string;
  meetingPath: string;
  /** See CallSessionConfig.afterCallPath. */
  afterCallPath?: string;
  meetingType: "regular" | "webinar";
  noiseSuppression: boolean;
  organizerName: string;
  recordingDefaultEnabled: boolean;
  roomName: string;
  startWithAudioMuted: boolean;
  startWithVideoMuted: boolean;
  title: string;
  userId: string;
}

const CALL_FRAME_MIN_HEIGHT = "clamp(420px, calc(100dvh - 220px), 720px)";
const MEETING_SUPPORT_SLUG_MAX_LENGTH = 128;

function getBoundedMeetingSlug(meetingSlug: string) {
  return meetingSlug
    .replace(/[\r\n\t]+/g, " ")
    .slice(0, MEETING_SUPPORT_SLUG_MAX_LENGTH);
}

function getMeetingSupportMailto(
  meetingSlug: string,
  failure: CallConnectionFailure,
) {
  if (!SUPPORT_EMAIL) return null;

  const subject = `Meeting support: ${failure.code}`;
  const body = [
    `Meeting slug: ${getBoundedMeetingSlug(meetingSlug)}`,
    `Occurred at: ${failure.occurredAt}`,
    `Error code: ${failure.code}`,
  ].join("\n");

  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}

function startupFailureCopy(code: string) {
  switch (code) {
    case "ADMISSION_DENIED":
      return "The host declined your request to join this meeting.";
    case "VIDEO_UNAVAILABLE":
      return "Video calls are not configured on this server. Ask your administrator to set up LiveKit.";
    case "NOT_FOUND":
      return "This meeting link is not valid for your account.";
    case "JOINED_FROM_ANOTHER_TAB":
      return "You joined this meeting from another tab or device. Continue there, or close it and reload this page.";
    default:
      return "The meeting server could not be reached. Check your connection, then retry.";
  }
}

/**
 * One calm connecting state. The room dock already carries mic, camera and
 * Leave, so this only says what is happening.
 */
function WaitingStage({
  awaitingAdmission,
  hasJoined,
  status,
}: {
  awaitingAdmission: boolean;
  hasJoined: boolean;
  status: "idle" | "loading" | "ready" | "error";
}) {
  if (hasJoined || status === "ready") {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="absolute inset-0 z-20 grid place-items-center bg-card p-6 text-center"
      data-testid="meeting-connecting-state"
      role="status"
    >
      <div className="grid max-w-sm justify-items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full border border-border-subtle bg-secondary text-secondary-foreground">
          {awaitingAdmission ? (
            <Clock aria-hidden="true" className="size-5" />
          ) : (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" />
          )}
        </span>
        <div className="grid gap-1">
          <h2 className="text-base font-semibold text-foreground">
            {awaitingAdmission ? "Waiting for the host" : "Joining the call"}
          </h2>
          <p className="text-sm text-secondary-foreground text-balance">
            {awaitingAdmission
              ? "You will join as soon as the host lets you in."
              : "Connecting your audio and video."}
          </p>
        </div>
      </div>
    </div>
  );
}

export function MeetingCallEmbed({
  afterCallPath,
  aiNotesDefaultEnabled,
  canPublishCaptions,
  canRecord,
  captionUiLanguage,
  className,
  devices,
  displayName,
  email,
  isHost,
  lobbyEnabled,
  meetingId,
  meetingPath,
  meetingType,
  noiseSuppression,
  organizerName,
  recordingDefaultEnabled,
  roomName,
  startWithAudioMuted,
  startWithVideoMuted,
  title,
  userId,
}: MeetingCallEmbedProps) {
  const stageTargetCleanupRef = useRef<(() => void) | null>(null);
  const reportedTerminationEventRef = useRef<string | null>(null);
  const [report, setReport] = useState<{
    eventId: string;
    state: "sending" | "sent" | "failed";
    error?: string;
  } | null>(null);
  const {
    awaitingAdmission,
    connectionFailure,
    hasJoined,
    registerStageTarget,
    retrySession,
    startSession,
    status,
  } = useCallSession();
  const boundedMeetingSlug = useMemo(
    () => getBoundedMeetingSlug(roomName),
    [roomName],
  );
  const supportMailto = useMemo(
    () =>
      connectionFailure
        ? getMeetingSupportMailto(roomName, connectionFailure)
        : null,
    [connectionFailure, roomName],
  );
  const unexpectedTerminationEventId =
    connectionFailure?.phase === "termination"
      ? connectionFailure.occurredAt
      : null;
  const currentReport = report?.eventId === unexpectedTerminationEventId ? report : null;
  const isReporting = currentReport?.state === "sending";
  const reportSubmitted = currentReport?.state === "sent";
  const reportError = currentReport?.error;
  const unexpectedTerminationReport = useMemo<MeetingFeedbackSubmission | null>(
    () => {
      if (connectionFailure?.phase !== "termination") {
        return null;
      }

      return createMeetingSupportSubmission({
        diagnostics: collectMeetingSupportDiagnostics({
          connectionQuality: connectionFailure.connectionQuality,
          failureCode: connectionFailure.code,
          meetingId,
          recordingActive: connectionFailure.recordingActive,
        }),
      });
    },
    [connectionFailure, meetingId],
  );
  const registerStageNode = useCallback(
    (node: HTMLDivElement | null) => {
      stageTargetCleanupRef.current?.();
      stageTargetCleanupRef.current = node
        ? registerStageTarget(node)
        : null;
    },
    [registerStageTarget],
  );
  const [isAskingAgain, setIsAskingAgain] = useState(false);
  const handleAskAgain = useCallback(async () => {
    setIsAskingAgain(true);
    try {
      const response = await fetch(
        `/api/meetings/${encodeURIComponent(meetingId)}/admission?slug=${encodeURIComponent(roomName)}`,
        { headers: { Accept: "application/json" }, method: "POST" },
      );
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: unknown } | null;
        toast.error(typeof payload?.error === "string" ? payload.error : "Your request could not be sent. Try again.");
        return;
      }
      toast.success("Your request was sent to the host.");
      retrySession();
    } finally {
      setIsAskingAgain(false);
    }
  }, [meetingId, retrySession, roomName]);

  const handleRetry = useCallback(() => {
    if (!retrySession()) {
      window.location.reload();
    }
  }, [retrySession]);

  const handleUnexpectedTerminationReport = useCallback(async () => {
    if (
      !unexpectedTerminationEventId ||
      !unexpectedTerminationReport ||
      isReporting ||
      reportedTerminationEventRef.current === unexpectedTerminationEventId
    ) {
      return;
    }

    reportedTerminationEventRef.current = unexpectedTerminationEventId;
    setReport({ eventId: unexpectedTerminationEventId, state: "sending" });

    try {
      const response = await fetch(meetingFeedbackEndpoint(meetingId), {
        body: JSON.stringify(unexpectedTerminationReport),
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const payload = (await response.json().catch(() => null)) as
        | { error?: unknown }
        | null;

      if (!response.ok) {
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "The problem report could not be sent. Please try again.",
        );
      }

      if (reportedTerminationEventRef.current === unexpectedTerminationEventId) {
        setReport({ eventId: unexpectedTerminationEventId, state: "sent" });
      }
    } catch (caught) {
      if (reportedTerminationEventRef.current !== unexpectedTerminationEventId) return;
      reportedTerminationEventRef.current = null;
      setReport({
        eventId: unexpectedTerminationEventId,
        state: "failed",
        error: caught instanceof Error
          ? caught.message
          : "The problem report could not be sent. Please try again.",
      });
    }
  }, [
    isReporting,
    meetingId,
    unexpectedTerminationEventId,
    unexpectedTerminationReport,
  ]);

  useEffect(() => {
    startSession({
      afterCallPath,
      aiNotesDefaultEnabled,
      canRecord,
      canPublishCaptions,
      captionSourceLanguage: captionUiLanguage === "ar" ? "en" : "ar",
      captionTargetLanguage: captionUiLanguage,
      captionUiLanguage,
      devices,
      displayName,
      email,
      isHost,
      lobbyEnabled,
      meetingId,
      meetingPath,
      meetingType,
      noiseSuppression,
      organizerName,
      recordingDefaultEnabled,
      roomName,
      startWithAudioMuted,
      startWithVideoMuted,
      title,
      userId,
    });
  }, [
    afterCallPath,
    aiNotesDefaultEnabled,
    canPublishCaptions,
    canRecord,
    captionUiLanguage,
    devices,
    displayName,
    email,
    isHost,
    lobbyEnabled,
    meetingId,
    meetingPath,
    meetingType,
    noiseSuppression,
    organizerName,
    recordingDefaultEnabled,
    roomName,
    startWithAudioMuted,
    startWithVideoMuted,
    startSession,
    title,
    userId,
  ]);

  useEffect(
    () => () => {
      stageTargetCleanupRef.current?.();
      stageTargetCleanupRef.current = null;
    },
    [],
  );

  if (connectionFailure) {
    const isRuntimeFailure = connectionFailure.phase === "runtime";
    const isUnexpectedTermination = connectionFailure.phase === "termination";
    // Retrying here would knock the other tab out, which then offers the same.
    const isJoinedElsewhere = connectionFailure.code === "JOINED_FROM_ANOTHER_TAB";
    // A declined entry request is a decision, not an error: one way forward.
    const isDenied = connectionFailure.code === "ADMISSION_DENIED";

    return (
      <div
        aria-atomic="true"
        aria-live="assertive"
        className={cn(
          "portal-call-stage-shell flex h-full items-center justify-center rounded-lg border border-border-subtle p-6",
          className,
        )}
        data-testid="meeting-call-embed"
        role="alert"
        style={{ minHeight: CALL_FRAME_MIN_HEIGHT }}
      >
        <div className="grid max-w-lg justify-items-center gap-4 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-card text-secondary-foreground shadow-sm">
            <ShieldAlert className="size-5" />
          </span>
          <div className="grid gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              {isUnexpectedTermination
                ? "Meeting quit unexpectedly"
                : isRuntimeFailure
                  ? "Meeting connection lost"
                  : isJoinedElsewhere
                    ? "Meeting open somewhere else"
                    : isDenied
                      ? "The host did not let you in"
                      : "Could not join the call"}
            </h2>
            <p className="text-sm leading-6 text-secondary-foreground">
              {isUnexpectedTermination
                ? "The call ended before you chose to leave. Rejoin to continue, or send a report so we can investigate."
                : isRuntimeFailure
                  ? "Meeting audio and video stopped. Retry to reconnect without leaving this room."
                  : startupFailureCopy(connectionFailure.code)}
            </p>
          </div>
          {isUnexpectedTermination ? (
            <>
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  disabled={status === "loading"}
                  onClick={handleRetry}
                  startIcon={<RefreshCw className="size-4" />}
                  type="button"
                >
                  Rejoin
                </Button>
                <Button
                  appearance="outline"
                  disabled={isReporting || reportSubmitted}
                  onClick={() => void handleUnexpectedTerminationReport()}
                  startIcon={<Send className="size-4" />}
                  type="button"
                  variant="secondary"
                >
                  {isReporting
                    ? "Sending report…"
                    : reportSubmitted
                      ? "Problem reported"
                      : "Report this problem"}
                </Button>
              </div>
              {unexpectedTerminationReport ? (
                <details className="w-full rounded-lg border border-border-subtle bg-card px-3 py-2 text-left text-sm text-secondary-foreground" open>
                  <summary className="cursor-pointer font-medium text-foreground">
                    Report details that will be sent
                  </summary>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words text-xs leading-5">
                    {JSON.stringify(unexpectedTerminationReport, null, 2)}
                  </pre>
                </details>
              ) : null}
              {reportSubmitted ? (
                <p className="text-sm text-secondary-foreground">
                  Your report was sent to your organization&apos;s administrators.
                </p>
              ) : null}
              {reportError ? (
                <p className="text-sm text-destructive" role="alert">
                  {reportError}
                </p>
              ) : null}
            </>
          ) : isDenied ? (
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                disabled={status === "loading" || isAskingAgain}
                onClick={() => void handleAskAgain()}
                startIcon={<RefreshCw className="size-4" />}
                type="button"
              >
                {isAskingAgain ? "Asking…" : "Ask again"}
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-2">
              {isJoinedElsewhere ? null : (
                <Button
                  disabled={status === "loading"}
                  onClick={handleRetry}
                  startIcon={<RefreshCw className="size-4" />}
                  type="button"
                >
                  Retry
                </Button>
              )}
              {supportMailto ? (
                <Button
                  appearance="outline"
                  nativeButton={false}
                  render={<a href={supportMailto} />}
                  startIcon={<Mail className="size-4" />}
                  variant="secondary"
                >
                  Contact support
                </Button>
              ) : null}
            </div>
          )}
          {isDenied ? null : (
          <details className="w-full rounded-lg border border-border-subtle bg-card px-3 py-2 text-left text-sm text-secondary-foreground">
            <summary className="cursor-pointer font-medium text-foreground">
              Technical details
            </summary>
            <dl className="mt-2 grid gap-2" dir="ltr">
              <div>
                <dt className="font-medium text-foreground">Meeting slug</dt>
                <dd className="break-all">{boundedMeetingSlug}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Error code</dt>
                <dd className="break-all">{connectionFailure.code}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">Occurred at</dt>
                <dd className="break-all">{connectionFailure.occurredAt}</dd>
              </div>
            </dl>
          </details>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "portal-call-stage-shell relative h-full overflow-hidden rounded-lg border border-border-subtle",
        className,
      )}
      data-testid="meeting-call-embed"
      style={{ minHeight: CALL_FRAME_MIN_HEIGHT }}
    >
      <WaitingStage
        awaitingAdmission={awaitingAdmission}
        hasJoined={hasJoined}
        status={status}
      />
      <div ref={registerStageNode} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
