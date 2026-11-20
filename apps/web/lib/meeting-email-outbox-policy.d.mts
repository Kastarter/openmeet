export const MEETING_EMAIL_MAX_ATTEMPTS: number;
export const MEETING_EMAIL_LEASE_MS: number;

export function parseMeetingEmailOutboxPayload(value: unknown):
  | {
      deliveryKind?: "update";
      meetingEditVersion?: number;
      recipientEmail: string;
      version: 1;
    }
  | {
      notificationId: string;
      recipientEmail: string;
      version: 2;
    }
  | {
      recordingId: string;
      recipientEmail: string;
      version: 3;
    };

export function resolveMeetingEmailSequence(
  payload: ReturnType<typeof parseMeetingEmailOutboxPayload>,
): number | undefined;

export function getMeetingEmailRetryDelayMs(attempts: number): number;

export function decideMeetingEmailLeaseExpiry(
  attempts: number,
  nowMs?: number,
  providerHandoffStarted?: boolean,
): {
  availableAtMs: number;
  retry: boolean;
  status: "failed" | "pending";
};

export function formatMeetingEmailDeliveryError(error: unknown): string;
