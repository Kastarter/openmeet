export const MEETING_EMAIL_MAX_ATTEMPTS = 8;
export const MEETING_EMAIL_LEASE_MS = 10 * 60 * 1000;

const MAX_RETRY_DELAY_MS = 15 * 60 * 1000;
const BASE_RETRY_DELAY_MS = 5 * 1000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseMeetingEmailOutboxPayload(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Meeting email payload must be an object.");
  }

  const payload = value;
  const recipients = payload.recipientEmails;

  if (
    (payload.version !== 1 && payload.version !== 2 && payload.version !== 3) ||
    !Array.isArray(recipients) ||
    recipients.length !== 1 ||
    typeof recipients[0] !== "string"
  ) {
    throw new Error("Meeting email payload must contain one supported recipient.");
  }

  const recipientEmail = recipients[0].trim().toLowerCase();

  if (!EMAIL_PATTERN.test(recipientEmail)) {
    throw new Error("Meeting email payload contains an invalid recipient.");
  }

  if (payload.version === 2) {
    if (typeof payload.notificationId !== "string" || !payload.notificationId.trim()) {
      throw new Error("Notification email payload requires a notification id.");
    }

    return {
      notificationId: payload.notificationId.trim(),
      recipientEmail,
      version: 2,
    };
  }

  if (payload.version === 3) {
    if (
      typeof payload.recordingId !== "string" ||
      !payload.recordingId.trim() ||
      payload.recordingId.trim().length > 200
    ) {
      throw new Error("Recording-ready email payload requires a recording id.");
    }

    return {
      recordingId: payload.recordingId.trim(),
      recipientEmail,
      version: 3,
    };
  }

  if (payload.deliveryKind !== undefined && payload.deliveryKind !== "update") {
    throw new Error("Meeting invite payload contains an invalid delivery kind.");
  }
  if (
    payload.meetingEditVersion !== undefined
    && (
      !Number.isSafeInteger(payload.meetingEditVersion)
      || payload.meetingEditVersion < 0
    )
  ) {
    throw new Error("Meeting email payload contains an invalid edit version.");
  }

  return {
    ...(payload.deliveryKind === "update" ? { deliveryKind: "update" } : {}),
    ...(payload.meetingEditVersion !== undefined
      ? { meetingEditVersion: payload.meetingEditVersion }
      : {}),
    recipientEmail,
    version: 1,
  };
}

export function resolveMeetingEmailSequence(payload) {
  // Legacy v1 rows predate snapshotted edit versions. Their creation-era
  // sequence is zero; deriving it from the mutable Meeting row can make a
  // later versioned update emit a lower ICS SEQUENCE.
  return payload.version === 1 ? payload.meetingEditVersion ?? 0 : undefined;
}

export function getMeetingEmailRetryDelayMs(attempts) {
  const safeAttempts = Number.isSafeInteger(attempts) ? Math.max(1, attempts) : 1;
  return Math.min(
    MAX_RETRY_DELAY_MS,
    BASE_RETRY_DELAY_MS * 2 ** Math.min(safeAttempts - 1, 16),
  );
}

export function decideMeetingEmailLeaseExpiry(
  attempts,
  nowMs = Date.now(),
  providerHandoffStarted = false,
) {
  // SMTP has no idempotent acceptance primitive. Once the durable marker says
  // DATA handoff began, recovery deliberately prefers possible loss plus
  // manual reconciliation over automatically delivering a duplicate.
  if (providerHandoffStarted) {
    return {
      availableAtMs: nowMs,
      retry: false,
      status: "failed",
    };
  }

  const safeAttempts = Number.isSafeInteger(attempts) ? Math.max(0, attempts) : 0;
  const terminal = safeAttempts >= MEETING_EMAIL_MAX_ATTEMPTS;

  return {
    availableAtMs: terminal
      ? nowMs
      : nowMs + getMeetingEmailRetryDelayMs(safeAttempts),
    retry: !terminal,
    status: terminal ? "failed" : "pending",
  };
}

export function formatMeetingEmailDeliveryError(error) {
  const message = error instanceof Error ? error.message : String(error);
  return message.slice(0, 2_000) || "Unknown meeting email delivery error.";
}
