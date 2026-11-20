export const MEETING_SUPPORT_DIAGNOSTICS_VERSION = 1 as const;

const MAX_COMMENT_LENGTH = 2_000;
const MAX_FAILURE_CODE_LENGTH = 64;
const MAX_MEETING_ID_LENGTH = 200;
const MAX_USER_AGENT_LENGTH = 512;
const RECENT_CONNECTION_QUALITY_KEY_PREFIX =
  "openmeet:recent-connection-quality:";

export type MeetingConnectionQuality = "good" | "poor" | "unknown";

export interface MeetingSupportDiagnostics {
  capturedAt: string;
  connectionQuality: MeetingConnectionQuality;
  connectionQualityCapturedAt: string | null;
  failureCode: string | null;
  meetingId: string;
  recordingActive: boolean;
  userAgent: string | null;
  version: typeof MEETING_SUPPORT_DIAGNOSTICS_VERSION;
}

export interface MeetingFeedbackSubmission {
  comment: string | null;
  diagnostics: MeetingSupportDiagnostics | null;
  rating: number;
  supportRequested: boolean;
}

interface RecentConnectionQuality {
  capturedAt: string;
  connectionQuality: MeetingConnectionQuality;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isConnectionQuality(value: unknown): value is MeetingConnectionQuality {
  return value === "good" || value === "poor" || value === "unknown";
}

function isIsoInstant(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 64 &&
    Number.isFinite(new Date(value).getTime())
  );
}

function isFailureCode(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length > 0 &&
    value.length <= MAX_FAILURE_CODE_LENGTH &&
    /^[A-Z0-9_.-]+$/.test(value)
  );
}

function storageKey(meetingId: string) {
  return `${RECENT_CONNECTION_QUALITY_KEY_PREFIX}${meetingId}`;
}

function recentConnectionQuality(meetingId: string): RecentConnectionQuality | null {
  if (typeof window === "undefined" || !meetingId) {
    return null;
  }

  try {
    const value = JSON.parse(
      window.sessionStorage.getItem(storageKey(meetingId)) ?? "null",
    ) as unknown;

    if (!isRecord(value)) {
      return null;
    }

    if (!isConnectionQuality(value.connectionQuality) || !isIsoInstant(value.capturedAt)) {
      return null;
    }

    return {
      capturedAt: value.capturedAt,
      connectionQuality: value.connectionQuality,
    };
  } catch {
    return null;
  }
}

export function rememberMeetingConnectionQuality(
  meetingId: string,
  connectionQuality: MeetingConnectionQuality,
) {
  if (
    typeof window === "undefined" ||
    !meetingId ||
    meetingId.length > MAX_MEETING_ID_LENGTH ||
    !isConnectionQuality(connectionQuality)
  ) {
    return;
  }

  try {
    const value: RecentConnectionQuality = {
      capturedAt: new Date().toISOString(),
      connectionQuality,
    };
    window.sessionStorage.setItem(storageKey(meetingId), JSON.stringify(value));
  } catch {
    // Browser storage can be disabled; support collection remains available.
  }
}

export function collectMeetingSupportDiagnostics({
  connectionQuality,
  failureCode,
  meetingId,
  recordingActive = false,
}: {
  connectionQuality?: MeetingConnectionQuality;
  failureCode?: string | null;
  meetingId: string;
  recordingActive?: boolean;
}): MeetingSupportDiagnostics {
  const remembered = recentConnectionQuality(meetingId);
  const userAgent =
    typeof navigator === "undefined" ? null : navigator.userAgent.slice(0, MAX_USER_AGENT_LENGTH) || null;

  return {
    capturedAt: new Date().toISOString(),
    connectionQuality: connectionQuality ?? remembered?.connectionQuality ?? "unknown",
    connectionQualityCapturedAt: remembered?.capturedAt ?? null,
    failureCode: isFailureCode(failureCode) ? failureCode : null,
    meetingId,
    recordingActive,
    userAgent,
    version: MEETING_SUPPORT_DIAGNOSTICS_VERSION,
  };
}

export function createMeetingSupportSubmission({
  comment,
  diagnostics,
  rating = 1,
}: {
  comment?: string | null;
  diagnostics: MeetingSupportDiagnostics;
  rating?: number;
}): MeetingFeedbackSubmission {
  return {
    comment: comment?.trim().slice(0, MAX_COMMENT_LENGTH) || null,
    diagnostics,
    rating,
    supportRequested: true,
  };
}

export function parseMeetingFeedbackSubmission(
  value: unknown,
  meetingId: string,
): MeetingFeedbackSubmission {
  if (!isRecord(value)) {
    throw new Error("Feedback must be a JSON object.");
  }

  const rating = value.rating;
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    throw new Error("rating must be a whole number from 1 to 5.");
  }

  if (typeof value.supportRequested !== "boolean") {
    throw new Error("supportRequested must be true or false.");
  }

  if (
    value.comment !== undefined &&
    value.comment !== null &&
    typeof value.comment !== "string"
  ) {
    throw new Error("comment must be text when provided.");
  }

  const comment =
    typeof value.comment === "string"
      ? value.comment.trim().slice(0, MAX_COMMENT_LENGTH) || null
      : null;

  if (!value.supportRequested) {
    if (value.diagnostics !== undefined && value.diagnostics !== null) {
      throw new Error("diagnostics can only be included with a support request.");
    }

    return {
      comment,
      diagnostics: null,
      rating,
      supportRequested: false,
    };
  }

  if (!isRecord(value.diagnostics)) {
    throw new Error("Support requests require diagnostics for review.");
  }

  const diagnostics = value.diagnostics;
  if (
    diagnostics.version !== MEETING_SUPPORT_DIAGNOSTICS_VERSION ||
    diagnostics.meetingId !== meetingId ||
    !isConnectionQuality(diagnostics.connectionQuality) ||
    !isIsoInstant(diagnostics.capturedAt) ||
    (diagnostics.connectionQualityCapturedAt !== null &&
      !isIsoInstant(diagnostics.connectionQualityCapturedAt)) ||
    (diagnostics.failureCode !== null && !isFailureCode(diagnostics.failureCode)) ||
    typeof diagnostics.recordingActive !== "boolean" ||
    (diagnostics.userAgent !== null &&
      (typeof diagnostics.userAgent !== "string" ||
        diagnostics.userAgent.length > MAX_USER_AGENT_LENGTH))
  ) {
    throw new Error("Support diagnostics are invalid.");
  }

  return {
    comment,
    diagnostics: {
      capturedAt: diagnostics.capturedAt,
      connectionQuality: diagnostics.connectionQuality,
      connectionQualityCapturedAt: diagnostics.connectionQualityCapturedAt,
      failureCode: diagnostics.failureCode,
      meetingId: diagnostics.meetingId,
      recordingActive: diagnostics.recordingActive,
      userAgent: diagnostics.userAgent,
      version: MEETING_SUPPORT_DIAGNOSTICS_VERSION,
    },
    rating,
    supportRequested: true,
  };
}

export function meetingFeedbackEndpoint(meetingId: string) {
  return `/api/meetings/${encodeURIComponent(meetingId)}/feedback`;
}
