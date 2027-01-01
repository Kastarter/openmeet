import "server-only";
import { activeMembership } from "@/lib/workspaces/membership";

import crypto from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import {
  isPermanentMeetingEmailDeliveryError,
  sendCalendarEventConfirmationEmail,
  sendMeetingInviteEmail,
  sendPortalNotificationEmail,
  sendRecordingReadyEmail,
} from "@/lib/email";
import {
  isNotificationEmailType,
  type EmailNotificationType,
} from "@/lib/notifications/contracts.mjs";
import {
  decideMeetingEmailLeaseExpiry,
  formatMeetingEmailDeliveryError,
  getMeetingEmailRetryDelayMs,
  MEETING_EMAIL_LEASE_MS,
  MEETING_EMAIL_MAX_ATTEMPTS,
  parseMeetingEmailOutboxPayload,
  resolveMeetingEmailSequence,
} from "@/lib/meeting-email-outbox-policy.mjs";
import { getMeetingLifecycleStatus } from "@/lib/meeting-lifecycle.mjs";
import { isGuestIdentityEmail } from "@/lib/guest-identity";
import { prisma } from "@/lib/prisma";
import { recordingObjectExists } from "@/lib/storage";

export type MeetingEmailOutboxKind =
  | "ai_notes_ready"
  | "cancellation"
  | "event_confirmation"
  | "invite"
  | "meeting_confirmation"
  | "meeting_starting_soon"
  | "recording_ready";

type NotificationEmailOutboxParent =
  | { calendarEventId: string; meetingId?: never }
  | { calendarEventId?: never; meetingId: string };

interface ClaimedMeetingEmailJob {
  attempts: number;
  id: string;
  leaseOwner: string;
}

const MEETING_EMAIL_HEARTBEAT_MS = Math.max(
  1_000,
  Math.floor(MEETING_EMAIL_LEASE_MS / 3),
);

export interface MeetingEmailJobResult {
  id: string;
  outcome: "failed" | "lost-lease" | "retry" | "sent" | "skipped";
}

class MeetingEmailLeaseLostError extends Error {
  constructor() {
    super("Meeting email lease was lost before SMTP provider handoff.");
    this.name = "MeetingEmailLeaseLostError";
  }
}

type MeetingEmailOutboxEnqueueInput =
  | {
      calendarEventId?: never;
      kind: Extract<
        MeetingEmailOutboxKind,
        "cancellation" | "invite" | "meeting_confirmation"
      >;
      deliveryKind?: "update";
      meetingEditVersion?: number;
      meetingId: string;
      recipientEmails: string[];
    }
  | {
      calendarEventId: string;
      kind: Extract<MeetingEmailOutboxKind, "event_confirmation">;
      meetingId?: never;
      recipientEmails: string[];
    };

export async function enqueueMeetingEmailOutboxJobs(
  transaction: Prisma.TransactionClient,
  input: MeetingEmailOutboxEnqueueInput,
) {
  const deliveryKind = "deliveryKind" in input ? input.deliveryKind : undefined;
  const meetingEditVersion =
    "meetingEditVersion" in input ? input.meetingEditVersion : undefined;
  if (deliveryKind === "update" && input.kind !== "invite") {
    throw new TypeError("Only invite outbox jobs can be marked as updates.");
  }

  const recipients = [
    ...new Set(
      input.recipientEmails.map((email) =>
        parseMeetingEmailOutboxPayload({
          recipientEmails: [email],
          version: 1,
        }).recipientEmail,
      ),
    ),
  ];

  if (recipients.length === 0) {
    return 0;
  }

  const result = await transaction.meetingEmailOutbox.createMany({
    data: recipients.map((recipientEmail) => ({
      calendarEventId: input.calendarEventId,
      kind: input.kind,
      meetingId: input.meetingId,
      payload: {
        ...(deliveryKind ? { deliveryKind } : {}),
        ...(meetingEditVersion !== undefined ? { meetingEditVersion } : {}),
        recipientEmails: [recipientEmail],
        version: 1,
      },
    })),
    skipDuplicates: true,
  });

  return result.count;
}

export async function enqueueNotificationEmailOutboxJob(
  transaction: Pick<Prisma.TransactionClient, "meetingEmailOutbox">,
  input: NotificationEmailOutboxParent & {
    notificationId: string;
    recipientEmail: string;
    type: EmailNotificationType;
  },
) {
  if (!isNotificationEmailType(input.type)) {
    throw new TypeError("Unsupported notification email type.");
  }

  const payload = parseMeetingEmailOutboxPayload({
    notificationId: input.notificationId,
    recipientEmails: [input.recipientEmail],
    version: 2,
  });

  if (payload.version !== 2) {
    throw new TypeError("Notification email payload must be v2.");
  }

  await transaction.meetingEmailOutbox.create({
    data: {
      calendarEventId: input.calendarEventId,
      kind: input.type,
      meetingId: input.meetingId,
      payload: {
        notificationId: payload.notificationId,
        recipientEmails: [payload.recipientEmail],
        version: 2,
      },
    },
  });
}

export async function enqueueRecordingReadyEmailOutboxJob(
  transaction: Pick<Prisma.TransactionClient, "meetingEmailOutbox">,
  input: {
    meetingId: string;
    recipientEmail: string;
    recordingId: string;
  },
) {
  const payload = parseMeetingEmailOutboxPayload({
    recipientEmails: [input.recipientEmail],
    recordingId: input.recordingId,
    version: 3,
  });

  if (payload.version !== 3) {
    throw new TypeError("Recording-ready email payload must be v3.");
  }

  const result = await transaction.meetingEmailOutbox.createMany({
    data: {
      kind: "recording_ready",
      meetingId: input.meetingId,
      payload: {
        recipientEmails: [payload.recipientEmail],
        recordingId: payload.recordingId,
        version: 3,
      },
    },
    skipDuplicates: true,
  });

  return result.count;
}

async function claimMeetingEmailJob() {
  const now = new Date();
  const expiredJobs = await prisma.meetingEmailOutbox.findMany({
    select: {
      attempts: true,
      id: true,
      leaseExpiresAt: true,
      leaseOwner: true,
      providerHandoffAt: true,
    },
    where: {
      leaseExpiresAt: { lte: now },
      status: "processing",
    },
  });

  for (const expiredJob of expiredJobs) {
    const disposition = decideMeetingEmailLeaseExpiry(
      expiredJob.attempts,
      now.getTime(),
      Boolean(expiredJob.providerHandoffAt),
    );
    const retryAt = new Date(disposition.availableAtMs);
    const message = disposition.retry
      ? `Meeting email delivery lease expired after attempt ${expiredJob.attempts}; retry scheduled for ${retryAt.toISOString()}.`
      : expiredJob.providerHandoffAt
        ? "SMTP delivery crossed the durable provider-handoff boundary and ended in an ambiguous state; the job was quarantined to prevent a duplicate and requires manual reconciliation."
        : `Meeting email delivery timed out after ${expiredJob.attempts} attempts.`;

    await prisma.meetingEmailOutbox.updateMany({
      data: {
        availableAt: retryAt,
        lastError: message,
        leaseExpiresAt: null,
        leaseOwner: null,
        status: disposition.status,
      },
      where: {
        id: expiredJob.id,
        leaseExpiresAt: expiredJob.leaseExpiresAt,
        leaseOwner: expiredJob.leaseOwner,
        status: "processing",
      },
    });
  }

  const leaseOwner = crypto.randomUUID();
  const leaseExpiresAt = new Date(now.getTime() + MEETING_EMAIL_LEASE_MS);
  const claimed = await prisma.$queryRaw<ClaimedMeetingEmailJob[]>`
    WITH candidate AS (
      SELECT job.id
      FROM "MeetingEmailOutbox" job
      WHERE job.status = 'pending'
        AND job.attempts < ${MEETING_EMAIL_MAX_ATTEMPTS}
        AND (
          job."availableAt" <= NOW()
          OR (
            job.kind = 'invite'
            AND EXISTS (
              SELECT 1
              FROM "Meeting" meeting
              WHERE meeting.id = job."meetingId"
                AND meeting."cancelledAt" IS NOT NULL
            )
          )
        )
        AND NOT EXISTS (
          SELECT 1
          FROM "MeetingEmailOutbox" predecessor
          WHERE predecessor."meetingId" IS NOT DISTINCT FROM job."meetingId"
            AND predecessor."calendarEventId" IS NOT DISTINCT FROM job."calendarEventId"
            AND predecessor.payload -> 'recipientEmails' ->> 0 =
                job.payload -> 'recipientEmails' ->> 0
            AND predecessor.sequence < job.sequence
            AND predecessor.status IN ('pending', 'processing')
        )
      ORDER BY job.sequence
      FOR UPDATE OF job SKIP LOCKED
      LIMIT 1
    )
    UPDATE "MeetingEmailOutbox" job
    SET
      attempts = job.attempts + 1,
      "leaseExpiresAt" = ${leaseExpiresAt},
      "leaseOwner" = ${leaseOwner},
      status = 'processing',
      "updatedAt" = NOW()
    FROM candidate
    WHERE job.id = candidate.id
      AND job.status = 'pending'
    RETURNING job.id, job.attempts, job."leaseOwner"
  `;

  return claimed[0] ?? null;
}

async function renewMeetingEmailLease(claim: ClaimedMeetingEmailJob) {
  const now = new Date();
  const result = await prisma.meetingEmailOutbox.updateMany({
    data: {
      leaseExpiresAt: new Date(now.getTime() + MEETING_EMAIL_LEASE_MS),
    },
    where: {
      id: claim.id,
      leaseExpiresAt: { gt: now },
      leaseOwner: claim.leaseOwner,
      status: "processing",
    },
  });

  return result.count === 1;
}

async function markMeetingEmailSmtpProviderHandoff(
  claim: ClaimedMeetingEmailJob,
) {
  const now = new Date();
  const result = await prisma.meetingEmailOutbox.updateMany({
    data: { providerHandoffAt: now },
    where: {
      id: claim.id,
      leaseExpiresAt: { gt: now },
      leaseOwner: claim.leaseOwner,
      providerHandoffAt: null,
      status: "processing",
    },
  });

  if (result.count !== 1) {
    throw new MeetingEmailLeaseLostError();
  }
}

function createMeetingEmailSmtpHandoffGuard(
  claim: ClaimedMeetingEmailJob,
) {
  let started = false;

  return {
    beforeSmtpData: async () => {
      await markMeetingEmailSmtpProviderHandoff(claim);
      started = true;
    },
    started: () => started,
  };
}

function describeMeetingEmailDeliveryFailure(
  error: unknown,
  smtpHandoffStarted: boolean,
) {
  if (!smtpHandoffStarted) {
    return error;
  }

  return new Error(
    `SMTP delivery became ambiguous after the durable provider handoff and was quarantined to prevent a duplicate; reconcile manually. ${formatMeetingEmailDeliveryError(error)}`,
  );
}

function startMeetingEmailHeartbeat(claim: ClaimedMeetingEmailJob) {
  let stopped = false;
  let inFlight: Promise<void> | null = null;
  const timer = setInterval(() => {
    if (inFlight) {
      return;
    }

    inFlight = renewMeetingEmailLease(claim).then((renewed) => {
      if (!stopped && !renewed) {
        console.warn(`Meeting email lease ownership was lost for ${claim.id}.`);
      }
    }).catch((error) => {
      console.error(
        `Meeting email heartbeat failed for ${claim.id}: ${formatMeetingEmailDeliveryError(error)}`,
      );
    }).finally(() => {
      inFlight = null;
    });
  }, MEETING_EMAIL_HEARTBEAT_MS);

  timer.unref?.();

  return async () => {
    stopped = true;
    clearInterval(timer);

    if (inFlight) {
      await inFlight;
    }
  };
}

async function finishMeetingEmailJob(
  claim: ClaimedMeetingEmailJob,
  outcome: "sent" | "skipped",
  notificationId?: string,
): Promise<MeetingEmailJobResult> {
  const updateCount = await prisma.$transaction(async (transaction) => {
    const sentAt = outcome === "sent" ? new Date() : null;
    const update = await transaction.meetingEmailOutbox.updateMany({
      data: {
        lastError: null,
        leaseExpiresAt: null,
        leaseOwner: null,
        sentAt,
        status: outcome,
      },
      where: {
        id: claim.id,
        leaseOwner: claim.leaseOwner,
        status: "processing",
      },
    });

    if (update.count === 1 && sentAt && notificationId) {
      await transaction.notification.updateMany({
        data: { emailedAt: sentAt },
        where: { emailedAt: null, id: notificationId },
      });
    }

    return update.count;
  });

  return {
    id: claim.id,
    outcome: updateCount === 1 ? outcome : "lost-lease",
  };
}

async function failMeetingEmailJob(
  claim: ClaimedMeetingEmailJob,
  error: unknown,
  permanent = false,
): Promise<MeetingEmailJobResult> {
  const terminal = permanent || claim.attempts >= MEETING_EMAIL_MAX_ATTEMPTS;
  const update = await prisma.meetingEmailOutbox.updateMany({
    data: {
      availableAt: terminal
        ? new Date()
        : new Date(Date.now() + getMeetingEmailRetryDelayMs(claim.attempts)),
      lastError: formatMeetingEmailDeliveryError(error),
      leaseExpiresAt: null,
      leaseOwner: null,
      status: terminal ? "failed" : "pending",
    },
    where: {
      id: claim.id,
      leaseOwner: claim.leaseOwner,
      status: "processing",
    },
  });

  return {
    id: claim.id,
    outcome:
      update.count !== 1 ? "lost-lease" : terminal ? "failed" : "retry",
  };
}

async function processClaimedMeetingEmailJob(
  claim: ClaimedMeetingEmailJob,
): Promise<MeetingEmailJobResult> {
  let job = await prisma.meetingEmailOutbox.findUnique({
    include: {
      calendarEvent: {
        include: {
          attendees: {
            include: {
              user: {
                select: { name: true },
              },
            },
            orderBy: { email: "asc" },
          },
          owner: true,
        },
      },
      meeting: {
        include: {
          attachments: {
            orderBy: { createdAt: "asc" },
            select: { filename: true },
          },
          calendarEvent: {
            select: { location: true },
          },
          invites: {
            orderBy: { email: "asc" },
          },
          organizer: true,
        },
      },
    },
    where: { id: claim.id },
  });

  if (!job || job.leaseOwner !== claim.leaseOwner || job.status !== "processing") {
    return { id: claim.id, outcome: "lost-lease" };
  }

  let payload: ReturnType<typeof parseMeetingEmailOutboxPayload>;

  try {
    payload = parseMeetingEmailOutboxPayload(job.payload);
  } catch (error) {
    return failMeetingEmailJob(claim, error, true);
  }

  const recipientEmail = payload.recipientEmail;
  if (isGuestIdentityEmail(recipientEmail)) {
    return finishMeetingEmailJob(claim, "skipped");
  }

  if (!(await renewMeetingEmailLease(claim))) {
    return { id: claim.id, outcome: "lost-lease" };
  }
  // The first read establishes the claim and parses immutable job metadata.
  // Re-read every delivery dependency after renewing the lease so a meeting
  // cancellation, invite removal, or preference update committed while this
  // worker was paused cannot be hidden by the earlier in-memory snapshot.
  const refreshedJob = await prisma.meetingEmailOutbox.findUnique({
    include: {
      calendarEvent: {
        include: {
          attendees: {
            include: {
              user: {
                select: { name: true },
              },
            },
            orderBy: { email: "asc" },
          },
          owner: true,
        },
      },
      meeting: {
        include: {
          attachments: {
            orderBy: { createdAt: "asc" },
            select: { filename: true },
          },
          calendarEvent: {
            select: { location: true },
          },
          invites: {
            orderBy: { email: "asc" },
          },
          organizer: true,
        },
      },
    },
    where: { id: claim.id },
  });
  if (
    !refreshedJob
    || refreshedJob.leaseOwner !== claim.leaseOwner
    || refreshedJob.status !== "processing"
  ) {
    return { id: claim.id, outcome: "lost-lease" };
  }
  job = refreshedJob;

  if (job.kind === "ai_notes_ready" || job.kind === "meeting_starting_soon") {
    if (payload.version !== 2) {
      return failMeetingEmailJob(claim, "Notification email payload must be v2.", true);
    }

    const notification = await prisma.notification.findUnique({
      include: {
        user: {
          select: {
            email: true,
            emailNotificationsEnabled: true,
          },
        },
      },
      where: { id: payload.notificationId },
    });

    if (
      !notification ||
      notification.type !== job.kind ||
      notification.user.email.toLowerCase() !== recipientEmail
    ) {
      return failMeetingEmailJob(claim, "Notification email target is invalid.", true);
    }

    if (notification.emailedAt || !(await activeMembership({
      id: notification.userId,
      organizationId: notification.organizationId,
    }))) {
      return finishMeetingEmailJob(claim, "skipped");
    }

    if (job.kind === "ai_notes_ready" && !job.meeting) {
      return failMeetingEmailJob(claim, "AI-notes email is missing its meeting.", true);
    }

    if (
      job.kind === "meeting_starting_soon" &&
      !job.meeting &&
      !job.calendarEvent
    ) {
      return failMeetingEmailJob(claim, "Starting-soon email is missing its event.", true);
    }

    if (
      job.kind === "meeting_starting_soon" &&
      job.meeting &&
      getMeetingLifecycleStatus(job.meeting) !== "upcoming"
    ) {
      return finishMeetingEmailJob(claim, "skipped");
    }

    if (!notification.user.emailNotificationsEnabled) {
      return finishMeetingEmailJob(claim, "skipped");
    }

    const handoff = createMeetingEmailSmtpHandoffGuard(claim);
    try {
      const delivery = await sendPortalNotificationEmail({
        beforeSmtpData: handoff.beforeSmtpData,
        body: notification.body,
        href: notification.href,
        messageId: `meeting-email-${job.id}`,
        subject: notification.title,
        to: recipientEmail,
      });

      return finishMeetingEmailJob(
        claim,
        delivery.skipped ? "skipped" : "sent",
        notification.id,
      );
    } catch (error) {
      if (error instanceof MeetingEmailLeaseLostError) {
        return { id: claim.id, outcome: "lost-lease" };
      }
      return failMeetingEmailJob(
        claim,
        describeMeetingEmailDeliveryFailure(error, handoff.started()),
        handoff.started() || isPermanentMeetingEmailDeliveryError(error),
      );
    }
  }

  if (job.kind === "recording_ready") {
    if (payload.version !== 3) {
      return failMeetingEmailJob(claim, "Recording-ready email payload must be v3.", true);
    }

    if (!job.meeting) {
      return failMeetingEmailJob(claim, "Recording-ready email is missing its meeting.", true);
    }

    if (job.meeting.organizer.email.trim().toLowerCase() !== recipientEmail) {
      return failMeetingEmailJob(
        claim,
        "Recording-ready email target is not the current organizer.",
        true,
      );
    }

    if (!job.meeting.organizer.emailNotificationsEnabled) {
      return finishMeetingEmailJob(claim, "skipped");
    }

    const recording = await prisma.recording.findFirst({
      select: { objectKey: true },
      where: {
        id: payload.recordingId,
        meetingId: job.meeting.id,
        objectKey: { not: "" },
        status: "uploaded",
      },
    });

    if (!recording || !recording.objectKey.trim()) {
      return finishMeetingEmailJob(claim, "skipped");
    }

    let recordingExists: boolean;
    try {
      recordingExists = await recordingObjectExists(recording.objectKey);
    } catch (error) {
      // Storage availability is not a reason to make a one-per-recording job
      // terminal. Keep the job pending so the durable outbox retries after a
      // transient S3/MinIO failure.
      return failMeetingEmailJob(claim, error);
    }

    if (!recordingExists) {
      return finishMeetingEmailJob(claim, "skipped");
    }

    const handoff = createMeetingEmailSmtpHandoffGuard(claim);
    try {
      const delivery = await sendRecordingReadyEmail({
        beforeSmtpData: handoff.beforeSmtpData,
        meeting: job.meeting,
        messageId: `meeting-email-${job.id}`,
        to: job.meeting.organizer.email,
      });

      return finishMeetingEmailJob(claim, delivery.skipped ? "skipped" : "sent");
    } catch (error) {
      if (error instanceof MeetingEmailLeaseLostError) {
        return { id: claim.id, outcome: "lost-lease" };
      }
      return failMeetingEmailJob(
        claim,
        describeMeetingEmailDeliveryFailure(error, handoff.started()),
        handoff.started() || isPermanentMeetingEmailDeliveryError(error),
      );
    }
  }

  if (job.kind === "event_confirmation") {
    if (!job.calendarEvent) {
      return failMeetingEmailJob(
        claim,
        "Calendar confirmation email is missing its event.",
        true,
      );
    }

    if (job.calendarEvent.owner.email.toLowerCase() !== recipientEmail) {
      return failMeetingEmailJob(
        claim,
        "Calendar confirmation email target is not the event owner.",
        true,
      );
    }

    if (
      job.calendarEvent.cancelledAt ||
      !job.calendarEvent.owner.emailNotificationsEnabled
    ) {
      return finishMeetingEmailJob(claim, "skipped");
    }

    const handoff = createMeetingEmailSmtpHandoffGuard(claim);
    try {
      const delivery = await sendCalendarEventConfirmationEmail({
        attendees: job.calendarEvent.attendees.map((attendee) => ({
          email: attendee.email,
          name: attendee.user?.name,
          optionality: attendee.optionality,
        })),
        beforeSmtpData: handoff.beforeSmtpData,
        calendarTimestamp: job.createdAt,
        event: job.calendarEvent,
        messageId: `meeting-email-${job.id}`,
        organizer: {
          email: job.calendarEvent.owner.email,
          name: job.calendarEvent.owner.name,
        },
        to: {
          email: job.calendarEvent.owner.email,
          name: job.calendarEvent.owner.name,
        },
      });

      return finishMeetingEmailJob(
        claim,
        delivery.skipped ? "skipped" : "sent",
      );
    } catch (error) {
      if (error instanceof MeetingEmailLeaseLostError) {
        return { id: claim.id, outcome: "lost-lease" };
      }
      return failMeetingEmailJob(
        claim,
        describeMeetingEmailDeliveryFailure(error, handoff.started()),
        handoff.started() || isPermanentMeetingEmailDeliveryError(error),
      );
    }
  }

  if (
    job.kind !== "invite" &&
    job.kind !== "cancellation" &&
    job.kind !== "meeting_confirmation"
  ) {
    return failMeetingEmailJob(claim, `Unknown meeting email kind: ${job.kind}`, true);
  }

  if (!job.meeting) {
    return failMeetingEmailJob(claim, "Meeting email is missing its meeting.", true);
  }

  const recipientInvite = job.meeting.invites.find(
    (invite) => invite.email.toLowerCase() === recipientEmail,
  );

  if (job.kind === "invite" && (job.meeting.cancelledAt || !recipientInvite)) {
    return finishMeetingEmailJob(claim, "skipped");
  }

  if (payload.version === 1 && payload.deliveryKind === "update" && !recipientInvite) {
    return finishMeetingEmailJob(claim, "skipped");
  }

  if (job.kind === "meeting_confirmation") {
    if (job.meeting.organizer.email.toLowerCase() !== recipientEmail) {
      return failMeetingEmailJob(
        claim,
        "Meeting confirmation email target is not the organizer.",
        true,
      );
    }

    if (
      job.meeting.cancelledAt ||
      !job.meeting.organizer.emailNotificationsEnabled
    ) {
      return finishMeetingEmailJob(claim, "skipped");
    }
  }

  const attendees = [
    ...job.meeting.invites.map((invite) => ({
      email: invite.email,
      name: invite.name,
      optionality: invite.optionality,
    })),
    ...(job.kind === "cancellation" && !recipientInvite
      ? [{ email: recipientEmail }]
      : []),
  ];
  const recipient = recipientInvite
    ? { email: recipientInvite.email, inviteToken: recipientInvite.token, name: recipientInvite.name }
    : job.kind === "meeting_confirmation"
      ? {
          email: job.meeting.organizer.email,
          name: job.meeting.organizer.name,
        }
      : { email: recipientEmail };

  const handoff = createMeetingEmailSmtpHandoffGuard(claim);
  try {
    const delivery = await sendMeetingInviteEmail({
      attendees,
      beforeSmtpData: handoff.beforeSmtpData,
      calendarTimestamp: job.createdAt,
      kind:
        job.kind === "invite"
        && payload.version === 1
        && payload.deliveryKind === "update"
          ? "update"
          : job.kind,
      meeting: {
        ...job.meeting,
        location: job.meeting.calendarEvent?.location ?? null,
      },
      messageId: `meeting-email-${job.id}`,
      organizer: {
        email: job.meeting.organizer.email,
        name: job.meeting.organizer.name,
      },
      sequence: resolveMeetingEmailSequence(payload),
      to: recipient,
    });

    return finishMeetingEmailJob(claim, delivery.skipped ? "skipped" : "sent");
  } catch (error) {
    if (error instanceof MeetingEmailLeaseLostError) {
      return { id: claim.id, outcome: "lost-lease" };
    }
    return failMeetingEmailJob(
      claim,
      describeMeetingEmailDeliveryFailure(error, handoff.started()),
      handoff.started() || isPermanentMeetingEmailDeliveryError(error),
    );
  }
}

export async function processQueuedMeetingEmailOutboxJobs(limit = 10) {
  const safeLimit = Number.isSafeInteger(limit) ? Math.min(25, Math.max(1, limit)) : 10;
  const results: MeetingEmailJobResult[] = [];

  for (let index = 0; index < safeLimit; index += 1) {
    const claim = await claimMeetingEmailJob();

    if (!claim) {
      break;
    }

    const stopHeartbeat = startMeetingEmailHeartbeat(claim);

    try {
      results.push(await processClaimedMeetingEmailJob(claim));
    } finally {
      await stopHeartbeat();
    }
  }

  return results;
}
