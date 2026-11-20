"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, cn } from "@openmeet/ui";
import {
  Mail,
  Mic,
  MicOff,
  PhoneOff,
  RefreshCw,
  Send,
  ShieldAlert,
  Video,
  VideoOff,
} from "lucide-react";
import {
  formatElapsedSeconds,
  useCallSession,
  type CallConnectionFailure,
} from "@/components/call-session-provider";
import type { JitsiDeviceLabels } from "@/components/connect/meeting-prejoin";
import {
  BrandLogo,
  BrandSymbol,
} from "@/components/brand-logo";
import { CopyLinkButton } from "@/components/copy-link-button";
import {
  collectMeetingSupportDiagnostics,
  createMeetingSupportSubmission,
  meetingFeedbackEndpoint,
  type MeetingFeedbackSubmission,
} from "@/lib/meeting-feedback";
import { SUPPORT_EMAIL } from "@/lib/support-contact";

interface JitsiMeetingEmbedProps {
  aiNotesDefaultEnabled: boolean;
  canPublishCaptions: boolean;
  canRecord: boolean;
  captionUiLanguage: "ar" | "en";
  className?: string;
  devices: JitsiDeviceLabels;
  displayName: string;
  email: string;
  isHost: boolean;
  jitsiBaseUrl: string;
  jwt: string;
  lobbyEnabled: boolean;
  meetingId: string;
  meetingPath: string;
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

function getScriptUrl(jitsiBaseUrl: string) {
  return `${jitsiBaseUrl.replace(/\/+$/, "")}/external_api.js`;
}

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

function WaitingStage({
  displayName,
  elapsedSeconds,
  hasJoined,
  isCameraOff,
  isMuted,
  meetingPath,
  onLeave,
  onToggleAudio,
  onToggleVideo,
  status,
}: {
  displayName: string;
  elapsedSeconds: number;
  hasJoined: boolean;
  isCameraOff: boolean;
  isMuted: boolean;
  meetingPath: string;
  onLeave: () => void;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  status: "idle" | "loading" | "ready" | "error";
}) {
  if (hasJoined || status === "ready") {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="portal-waiting-stage absolute inset-0 z-20 grid place-items-center overflow-hidden p-6 text-center"
    >
      <div className="portal-waiting-ring portal-waiting-ring-one" aria-hidden="true" />
      <div className="portal-waiting-ring portal-waiting-ring-two" aria-hidden="true" />
      <div className="relative z-10 grid max-w-lg justify-items-center gap-5">
        <Badge color={status === "loading" ? "primary" : "success"} size="sm" variant="dot">
          {status === "loading" ? "Connecting" : "Ready"}
        </Badge>
        <div className="portal-waiting-mark grid place-items-center rounded-full border border-border-subtle bg-card">
          <BrandSymbol className="size-10" />
        </div>
        <div className="grid justify-items-center gap-3">
          <BrandLogo className="portal-waiting-logo" />
          <div className="grid gap-2">
            <h2 className="text-2xl font-semibold tracking-normal text-foreground">
              Waiting for others
            </h2>
            <p className="max-w-md text-sm leading-6 text-secondary-foreground">
              {displayName} is in the room. Share the meeting link while media connects.
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-wide text-secondary-foreground">
            Live · {formatElapsedSeconds(elapsedSeconds)}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            appearance={isMuted ? "solid" : "outline"}
            aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
            iconOnly
            onClick={onToggleAudio}
            size="icon"
            startIcon={isMuted ? <MicOff className="size-4" /> : <Mic className="size-4" />}
            type="button"
            variant={isMuted ? "warning" : "secondary"}
          />
          <Button
            appearance={isCameraOff ? "solid" : "outline"}
            aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
            iconOnly
            onClick={onToggleVideo}
            size="icon"
            startIcon={isCameraOff ? <VideoOff className="size-4" /> : <Video className="size-4" />}
            type="button"
            variant={isCameraOff ? "warning" : "secondary"}
          />
          <CopyLinkButton
            appearance="outline"
            label="Copy invite"
            path={meetingPath}
            size="md"
            variant="secondary"
          />
          <Button
            appearance="solid"
            onClick={onLeave}
            size="md"
            startIcon={<PhoneOff className="size-4" />}
            type="button"
            variant="destructive"
          >
            Leave
          </Button>
        </div>
      </div>
    </div>
  );
}

export function JitsiMeetingEmbed({
  aiNotesDefaultEnabled,
  canPublishCaptions,
  canRecord,
  captionUiLanguage,
  className,
  devices,
  displayName,
  email,
  isHost,
  jitsiBaseUrl,
  jwt,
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
}: JitsiMeetingEmbedProps) {
  const stageTargetCleanupRef = useRef<(() => void) | null>(null);
  const reportedTerminationEventRef = useRef<string | null>(null);
  const [reportError, setReportError] = useState("");
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const {
    connectionFailure,
    elapsedSeconds,
    endCall,
    hasJoined,
    isCameraOff,
    isMuted,
    registerStageTarget,
    retrySession,
    startSession,
    status,
    toggleAudio,
    toggleVideo,
  } = useCallSession();
  const scriptUrl = useMemo(() => getScriptUrl(jitsiBaseUrl), [jitsiBaseUrl]);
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
    setReportError("");
    setIsReporting(true);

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

      setReportSubmitted(true);
    } catch (caught) {
      reportedTerminationEventRef.current = null;
      setReportError(
        caught instanceof Error
          ? caught.message
          : "The problem report could not be sent. Please try again.",
      );
    } finally {
      setIsReporting(false);
    }
  }, [
    isReporting,
    meetingId,
    unexpectedTerminationEventId,
    unexpectedTerminationReport,
  ]);

  useEffect(() => {
    setIsReporting(false);
    setReportError("");
    setReportSubmitted(false);
  }, [unexpectedTerminationEventId]);

  useEffect(() => {
    startSession({
      aiNotesDefaultEnabled,
      canRecord,
      canPublishCaptions,
      captionToken: jwt,
      captionSourceLanguage: captionUiLanguage === "ar" ? "en" : "ar",
      captionTargetLanguage: captionUiLanguage,
      captionUiLanguage,
      devices,
      displayName,
      email,
      isHost,
      jitsiBaseUrl,
      jwt,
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
    aiNotesDefaultEnabled,
    canPublishCaptions,
    canRecord,
    captionUiLanguage,
    devices,
    displayName,
    email,
    isHost,
    jitsiBaseUrl,
    jwt,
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

    return (
      <div
        aria-atomic="true"
        aria-live="assertive"
        className={cn(
          "portal-call-stage-shell flex h-full items-center justify-center rounded-lg border border-border-subtle p-6",
          className,
        )}
        data-testid="jitsi-embed"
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
                  : "Approve meeting access"}
            </h2>
            <p className="text-sm leading-6 text-secondary-foreground">
              {isUnexpectedTermination
                ? "The call ended before you chose to leave. Rejoin to continue, or send a report so we can investigate."
                : isRuntimeFailure
                  ? "Meeting audio and video stopped. Retry to reconnect without leaving this room."
                  : "We could not start meeting media. Approve access, return here, then retry."}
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
          ) : (
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                disabled={status === "loading"}
                onClick={handleRetry}
                startIcon={<RefreshCw className="size-4" />}
                type="button"
              >
                Retry
              </Button>
              {!isRuntimeFailure ? (
                <Button
                  appearance="outline"
                  nativeButton={false}
                  render={<a href={scriptUrl} rel="noreferrer" target="_blank" />}
                  startIcon={<ShieldAlert className="size-4" />}
                  variant="secondary"
                >
                  Approve access
                </Button>
              ) : null}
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
              {!isRuntimeFailure ? (
                <div>
                  <dt className="font-medium text-foreground">
                    Admin approval URL
                  </dt>
                  <dd className="break-all">
                    <a
                      className="text-primary underline underline-offset-2"
                      href={scriptUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {scriptUrl}
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </details>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "portal-call-stage-shell relative h-full overflow-hidden rounded-lg border border-border-subtle [&_iframe]:!absolute [&_iframe]:!inset-0 [&_iframe]:!h-full [&_iframe]:!w-full [&_iframe]:!border-0",
        className,
      )}
      data-testid="jitsi-embed"
      style={{ minHeight: CALL_FRAME_MIN_HEIGHT }}
    >
      <WaitingStage
        displayName={displayName}
        elapsedSeconds={elapsedSeconds}
        hasJoined={hasJoined}
        isCameraOff={isCameraOff}
        isMuted={isMuted}
        meetingPath={meetingPath}
        onLeave={() => endCall({ navigateTo: `${meetingPath}/notes?feedback=1` })}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        status={status}
      />
      <div ref={registerStageNode} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
