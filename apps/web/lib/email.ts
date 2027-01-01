import "server-only";

import { createConnection, isIP, type Socket } from "node:net";
import { connect as connectTls } from "node:tls";
import { smtpUsesTls } from "@/lib/identity-config";
import {
  buildMeetingIcs,
  buildStandaloneCalendarEventIcs,
  getMeetingEnd,
  getMeetingJoinUrl,
  getMeetingPasscode,
  getPortalOrigin,
  getMeetingStart,
  type CalendarMethod,
  type CalendarAttendee,
  type CalendarMeeting,
  type StandaloneCalendarEvent,
} from "@/lib/ics";
import { formatMeetingDisplayDate } from "@/lib/meeting-email-format.mjs";
import { normalizeNotificationHref } from "@/lib/notifications/contracts.mjs";

type MeetingEmailKind = "invite" | "cancellation" | "meeting_confirmation" | "update";

interface SendMeetingInviteEmailOptions {
  attendees: CalendarAttendee[];
  beforeSmtpData?: () => Promise<void>;
  calendarTimestamp?: Date;
  kind?: MeetingEmailKind;
  messageId?: string;
  meeting: CalendarMeeting;
  organizer: CalendarAttendee;
  sequence?: number;
  to: CalendarAttendee;
}

interface SendPortalNotificationEmailOptions {
  beforeSmtpData?: () => Promise<void>;
  body: string;
  href: string;
  messageId?: string;
  subject: string;
  to: string;
}

/**
 * An email a user composed with the OpenMeet assistant and confirmed for sending.
 *
 * It is delivered from the configured OpenMeet sender with the user as
 * Reply-To, because neither Resend nor the SMTP relay is authorized to send as
 * an arbitrary user address. Confirmation UI states this so nobody expects
 * the message to arrive from their own mailbox.
 */
export interface SendUserComposedEmailOptions {
  beforeSmtpData?: () => Promise<void>;
  body: string;
  messageId?: string;
  replyToEmail: string;
  replyToName: string;
  subject: string;
  to: string;
}

interface SendRecordingReadyEmailOptions {
  beforeSmtpData?: () => Promise<void>;
  meeting: Pick<CalendarMeeting, "slug" | "title">;
  messageId?: string;
  to: string;
}

interface SendCalendarEventConfirmationEmailOptions {
  attendees: CalendarAttendee[];
  beforeSmtpData?: () => Promise<void>;
  calendarTimestamp?: Date;
  event: StandaloneCalendarEvent;
  messageId?: string;
  organizer: CalendarAttendee;
  to: CalendarAttendee;
}

interface SmtpMessage {
  from: string;
  message: string;
  to: string;
}

interface SmtpConfig {
  fromAddress: string;
  fromHeader: string;
  host: string;
  port: number;
  tls: boolean;
  timeoutMs: number;
}

class MeetingEmailConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MeetingEmailConfigurationError";
  }
}

class SmtpResponseError extends Error {
  readonly responseCode: number;

  constructor(response: string, responseCode: number) {
    super(`Unexpected SMTP response ${response.trim()}`);
    this.name = "SmtpResponseError";
    this.responseCode = responseCode;
  }
}

class ResendResponseError extends Error {
  readonly responseCode: number;

  constructor(body: string, responseCode: number) {
    super(`Resend API error ${responseCode}: ${body.slice(0, 300)}`);
    this.name = "ResendResponseError";
    this.responseCode = responseCode;
  }
}

export function isPermanentMeetingEmailDeliveryError(error: unknown) {
  return (
    error instanceof MeetingEmailConfigurationError ||
    (error instanceof SmtpResponseError && error.responseCode >= 500) ||
    (error instanceof ResendResponseError &&
      error.responseCode >= 400 &&
      error.responseCode < 500 &&
      error.responseCode !== 409 &&
      error.responseCode !== 429)
  );
}

function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    return null;
  }

  // Resend requires a from address on a verified domain; onboarding@resend.dev
  // works out of the box for testing until a domain is verified.
  const from =
    process.env.OPENMEET_EMAIL_FROM?.trim() ||
    "OpenMeet <onboarding@resend.dev>";

  return { apiKey, from };
}

function normalizeDeliveryIdempotencyKey(value?: string) {
  return value?.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 160) || null;
}

function resendRequestHeaders(apiKey: string, messageId?: string) {
  const idempotencyKey = normalizeDeliveryIdempotencyKey(messageId);

  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
  };
}

function smtpIdempotencyHeaders(messageId?: string) {
  const idempotencyKey = normalizeDeliveryIdempotencyKey(messageId);
  return idempotencyKey
    ? [`Resend-Idempotency-Key: ${idempotencyKey}`]
    : [];
}

async function sendResendMessage(
  config: { apiKey: string; from: string },
  options: SendMeetingInviteEmailOptions,
) {
  const start = getMeetingStart(
    options.meeting,
    options.calendarTimestamp ?? new Date(),
  );
  const end = getMeetingEnd(start, options.meeting.durationMinutes);
  const kind = options.kind ?? "invite";
  const joinUrl = getMeetingJoinUrl(
    options.meeting.slug,
    kind === "invite" || kind === "update" ? options.to.inviteToken : null,
  );
  const method: CalendarMethod = kind === "cancellation" ? "CANCEL" : "REQUEST";
  const subjectPrefix =
    kind === "cancellation"
      ? "Canceled"
      : kind === "meeting_confirmation"
        ? "Scheduled"
        : kind === "update"
          ? "Updated"
      : options.meeting.scheduledAt
        ? "Invitation"
        : "Join now";
  const subject = `${subjectPrefix}: ${options.meeting.title} at ${formatMeetingDisplayDate(
    start,
    options.meeting.scheduledTimeZone,
  )}`;
  const ics = buildMeetingIcs({
    attendees: options.attendees,
    recipientJoinValue:
      kind === "invite" || kind === "update" ? options.to.inviteToken : null,
    meeting: options.meeting,
    method,
    organizer: options.organizer,
    sequence: options.sequence,
    startOverride: start,
    timestampOverride: options.calendarTimestamp,
  });
  const response = await fetch("https://api.resend.com/emails", {
    body: JSON.stringify({
      attachments: [
        {
          content: Buffer.from(ics, "utf8").toString("base64"),
          filename:
            kind === "cancellation"
              ? "cancel.ics"
              : kind === "meeting_confirmation"
                ? "meeting.ics"
                : "invite.ics",
        },
      ],
      from: config.from,
      html: buildHtmlBody({
        attendees: options.attendees,
        joinUrl,
        kind,
        meeting: options.meeting,
        organizer: options.organizer,
        start,
      }),
      subject,
      text: buildTextBody({
        attendees: options.attendees,
        joinUrl,
        kind,
        meeting: options.meeting,
        organizer: options.organizer,
        start,
      }),
      to: [options.to.email],
    }),
    headers: resendRequestHeaders(config.apiKey, options.messageId),
    method: "POST",
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    throw new ResendResponseError(await response.text(), response.status);
  }

  return { endsAt: end, skipped: false };
}

function getSmtpConfig() {
  const host = process.env.OPENMEET_SMTP_HOST?.trim();

  if (!host) {
    return null;
  }

  const rawPort = Number(process.env.OPENMEET_SMTP_PORT);
  const fromHeader = process.env.OPENMEET_EMAIL_FROM?.trim();

  if (!Number.isFinite(rawPort) || rawPort <= 0) {
    throw new MeetingEmailConfigurationError(
      "OPENMEET_SMTP_PORT is required when SMTP is configured.",
    );
  }

  if (!fromHeader) {
    throw new MeetingEmailConfigurationError(
      "OPENMEET_EMAIL_FROM is required when SMTP is configured.",
    );
  }

  return {
    fromAddress: extractEmailAddress(fromHeader),
    fromHeader,
    host,
    port: Math.floor(rawPort),
    tls: smtpUsesTls(),
    timeoutMs: Math.max(
      1_000,
      Math.min(60_000, Number(process.env.OPENMEET_SMTP_TIMEOUT_MS) || 10_000),
    ),
  } satisfies SmtpConfig;
}

function extractEmailAddress(value: string) {
  return value.match(/<([^<>]+)>/)?.[1] ?? value;
}

function encodeHeader(value: string) {
  if (/^[\x20-\x7e]*$/.test(value)) {
    return value;
  }

  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function chunkBase64(value: string) {
  const encoded = Buffer.from(value, "utf8").toString("base64");
  const chunks: string[] = [];

  for (let index = 0; index < encoded.length; index += 76) {
    chunks.push(encoded.slice(index, index + 76));
  }

  return chunks.join("\r\n");
}

function createPortalNotificationMimeMessage(
  options: SendPortalNotificationEmailOptions,
  smtp: SmtpConfig,
) {
  const safeMessageId = normalizeDeliveryIdempotencyKey(options.messageId);
  const portalUrl = new URL(
    normalizeNotificationHref(options.href),
    `${getPortalOrigin()}/`,
  ).toString();
  const text = `${options.body}\n\nOpen in OpenMeet: ${portalUrl}`;
  const lines = [
    `From: ${smtp.fromHeader}`,
    `To: ${options.to}`,
    `Subject: ${encodeHeader(options.subject)}`,
    "MIME-Version: 1.0",
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${safeMessageId || crypto.randomUUID()}@example.com>`,
    ...smtpIdempotencyHeaders(options.messageId),
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    chunkBase64(text),
    "",
  ];

  return {
    from: smtp.fromAddress,
    message: lines.join("\r\n"),
    to: options.to,
  };
}

function buildRecordingReadyEmailContent(
  options: SendRecordingReadyEmailOptions,
) {
  const meetingUrl = new URL(getMeetingJoinUrl(options.meeting.slug));
  const playbackUrl = new URL("/login", meetingUrl);
  // The media endpoint intentionally returns JSON 401 for unauthenticated
  // stream requests. Send the recipient through the portal login page instead;
  // it returns an existing session to the meeting page, where the recording
  // player performs the authorized media request.
  playbackUrl.searchParams.set(
    "next",
    `${meetingUrl.pathname}${meetingUrl.search}`,
  );
  const playbackUrlString = playbackUrl.toString();
  const subject = `Recording ready: ${options.meeting.title}`;
  const text = [
    `The recording for ${options.meeting.title} is ready to play.`,
    "",
    `Open recording: ${playbackUrlString}`,
    "",
    "Sign in to OpenMeet to access the recording.",
  ].join("\n");
  const title = escapeHtml(options.meeting.title);
  const safePlaybackUrl = escapeHtml(playbackUrlString);
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f2f3f3;color:#141414;font-family:Inter,-apple-system,'Segoe UI',Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f2f3f3;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;">
            <tr>
              <td style="padding:32px;" align="center">
                <p style="margin:0 0 10px;color:#C8242A;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">Recording ready</p>
                <h1 style="margin:0 0 14px;color:#141414;font-size:24px;line-height:1.3;font-weight:800;">${title}</h1>
                <p style="margin:0;color:#5b5b5b;font-size:14px;line-height:1.6;">Your meeting recording is ready to play.</p>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px auto 0;">
                  <tr>
                    <td style="border-radius:10px;background:#D92D33;">
                      <a href="${safePlaybackUrl}" style="display:inline-block;padding:14px 36px;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;letter-spacing:.01em;">Play recording</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:16px 0 0;color:#8a8a8a;font-size:12px;line-height:1.6;word-break:break-all;">Or copy this link:<br /><a href="${safePlaybackUrl}" style="color:#C8242A;">${safePlaybackUrl}</a></p>
                <p style="margin:20px 0 0;color:#8a8a8a;font-size:13px;line-height:1.6;">Sign in to OpenMeet to access the recording.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { html, playbackUrl: playbackUrlString, subject, text };
}

function createRecordingReadyMimeMessage(
  options: SendRecordingReadyEmailOptions,
  smtp: SmtpConfig,
) {
  const { html, subject, text } = buildRecordingReadyEmailContent(options);
  const alternativeBoundary = `alt-${crypto.randomUUID()}`;
  const safeMessageId = normalizeDeliveryIdempotencyKey(options.messageId);
  const lines = [
    `From: ${smtp.fromHeader}`,
    `To: ${options.to}`,
    `Subject: ${encodeHeader(subject)}`,
    "MIME-Version: 1.0",
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${safeMessageId || crypto.randomUUID()}@example.com>`,
    ...smtpIdempotencyHeaders(options.messageId),
    `Content-Type: multipart/alternative; boundary="${alternativeBoundary}"`,
    "",
    `--${alternativeBoundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    chunkBase64(text),
    `--${alternativeBoundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    chunkBase64(html),
    `--${alternativeBoundary}--`,
    "",
  ];

  return {
    from: smtp.fromAddress,
    message: lines.join("\r\n"),
    to: options.to,
  };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeEmailAgenda(value?: string | null) {
  return value?.replace(/\r\n?/g, "\n").trim() || null;
}

function normalizeEmailLocation(value?: string | null) {
  return value?.replace(/\r\n?/g, "\n").trim() || null;
}

function formatEmailInvitee({ email, name }: CalendarAttendee) {
  const displayName = name?.trim();
  return displayName ? `${displayName} <${email}>` : email;
}

function locationTextLines(value?: string | null) {
  const location = normalizeEmailLocation(value);
  return location ? [`Location: ${location}`] : [];
}

function inviteesTextLines(attendees: CalendarAttendee[]) {
  const requiredAttendees = attendees.filter(
    (attendee) => attendee.optionality !== "optional",
  );
  const optionalAttendees = attendees.filter(
    (attendee) => attendee.optionality === "optional",
  );

  return [
    ...(requiredAttendees.length
      ? ["Required attendees:", ...requiredAttendees.map(formatEmailInvitee)]
      : []),
    ...(requiredAttendees.length && optionalAttendees.length ? [""] : []),
    ...(optionalAttendees.length
      ? ["Optional attendees:", ...optionalAttendees.map(formatEmailInvitee)]
      : []),
  ];
}

function meetingDetailsTextLines({
  attendees,
  location,
}: {
  attendees: CalendarAttendee[];
  location?: string | null;
}) {
  const locationLines = locationTextLines(location);
  const inviteeLines = inviteesTextLines(attendees);
  const details = [
    ...locationLines,
    ...(locationLines.length && inviteeLines.length ? [""] : []),
    ...inviteeLines,
  ];

  return details.length ? [...details, ""] : [];
}

function meetingTypeTextLine(meeting: CalendarMeeting) {
  return `Meeting type: ${meeting.meetingType === "webinar" ? "Webinar" : "Regular meeting"}`;
}

function passcodeTextLines(meeting: CalendarMeeting) {
  const passcode = getMeetingPasscode(meeting);

  return passcode ? [`Passcode: ${passcode}`] : [];
}

function passcodeHtmlChip(meeting: CalendarMeeting) {
  const passcode = getMeetingPasscode(meeting);

  if (!passcode) {
    return "";
  }

  return `<td style="width:8px;font-size:0;">&nbsp;</td>
                          <td style="background:#f2f3f3;border-radius:999px;padding:8px 16px;">
                            <span style="color:#5b5b5b;font-size:13px;font-weight:700;">🔒 Passcode ${escapeHtml(passcode)}</span>
                          </td>`;
}

function locationHtmlDetails(value?: string | null) {
  const location = normalizeEmailLocation(value);

  if (!location) {
    return "";
  }

  return `<tr>
                            <td style="padding:0 0 14px;">
                              <p style="margin:0 0 4px;color:#141414;font-size:13px;font-weight:700;">Location</p>
                              <div dir="auto" style="margin:0;color:#5b5b5b;font-size:14px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(location).replace(/\n/g, "<br />")}</div>
                            </td>
                          </tr>`;
}

function inviteesHtmlDetails(attendees: CalendarAttendee[]) {
  if (attendees.length === 0) {
    return "";
  }

  const attendeeList = (label: string, invitees: CalendarAttendee[]) => {
    if (invitees.length === 0) {
      return "";
    }

    const entries = invitees.map(({ email, name }) => {
      const displayName = name?.trim();
      const display = displayName
        ? `${escapeHtml(displayName)} &lt;${escapeHtml(email)}&gt;`
        : escapeHtml(email);

      return `<div dir="auto" style="margin:0 0 4px;color:#5b5b5b;font-size:14px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word;">${display}</div>`;
    }).join("");

    return `<p style="margin:10px 0 4px;color:#141414;font-size:12px;font-weight:700;">${label}</p>${entries}`;
  };
  const requiredAttendees = attendees.filter(
    (attendee) => attendee.optionality !== "optional",
  );
  const optionalAttendees = attendees.filter(
    (attendee) => attendee.optionality === "optional",
  );
  const invitees = `${attendeeList("Required attendees", requiredAttendees)}${attendeeList("Optional attendees", optionalAttendees)}`;

  return `<tr>
                            <td style="padding:0;">
                              ${invitees}
                            </td>
                          </tr>`;
}

function meetingDetailsHtmlBlock({
  attendees,
  location,
}: {
  attendees: CalendarAttendee[];
  location?: string | null;
}) {
  const locationDetails = locationHtmlDetails(location);
  const inviteeDetails = inviteesHtmlDetails(attendees);

  if (!locationDetails && !inviteeDetails) {
    return "";
  }

  return `<tr>
                    <td style="padding:18px 32px 0;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f8f8;border:1px solid #e5e7eb;border-radius:10px;">
                        <tr>
                          <td style="padding:16px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                              ${locationDetails}
                              ${locationDetails && inviteeDetails ? `<tr><td style="height:1px;background:#e5e7eb;font-size:0;line-height:0;">&nbsp;</td></tr><tr><td style="height:14px;font-size:0;line-height:0;">&nbsp;</td></tr>` : ""}
                              ${inviteeDetails}
                            </table>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>`;
}

function agendaTextLines(value?: string | null) {
  const agenda = normalizeEmailAgenda(value);

  return agenda ? ["", "Agenda:", agenda] : [];
}

function agendaHtmlBlock(value?: string | null) {
  const agenda = normalizeEmailAgenda(value);

  if (!agenda) {
    return "";
  }

  const content = escapeHtml(agenda).replace(/\n/g, "<br />");

  return `<tr>
                    <td style="padding:18px 32px 0;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f8f8;border:1px solid #e5e7eb;border-radius:10px;">
                        <tr>
                          <td style="padding:16px;">
                            <p style="margin:0 0 6px;color:#141414;font-size:13px;font-weight:700;">Agenda</p>
                            <div dir="auto" style="margin:0;color:#5b5b5b;font-size:14px;line-height:1.6;overflow-wrap:anywhere;word-break:break-word;">${content}</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>`;
}

function attachmentTextLines(
  attachments: CalendarMeeting["attachments"],
  joinUrl: string,
) {
  if (!attachments?.length) {
    return [];
  }

  return [
    "",
    "Attachments:",
    ...attachments.map((attachment) => `- ${attachment.filename}`),
    "",
    `Open the meeting to download attachments: ${joinUrl}`,
  ];
}

function attachmentsHtmlBlock(
  attachments: CalendarMeeting["attachments"],
  joinUrl: string,
) {
  if (!attachments?.length) {
    return "";
  }

  const attachmentItems = attachments
    .map(
      (attachment) =>
        `<li style="margin:0 0 5px;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(attachment.filename)}</li>`,
    )
    .join("");
  const safeJoinUrl = escapeHtml(joinUrl);

  return `<tr>
                    <td style="padding:18px 32px 0;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f7f8f8;border:1px solid #e5e7eb;border-radius:10px;">
                        <tr>
                          <td style="padding:16px;">
                            <p style="margin:0 0 6px;color:#141414;font-size:13px;font-weight:700;">Attachments</p>
                            <ul style="margin:0;padding-left:20px;color:#5b5b5b;font-size:14px;line-height:1.5;">${attachmentItems}</ul>
                            <p style="margin:12px 0 0;color:#5b5b5b;font-size:13px;line-height:1.5;"><a href="${safeJoinUrl}" style="color:#C8242A;font-weight:600;">Open the meeting to download files</a></p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>`;
}

function buildTextBody({
  attendees,
  kind,
  joinUrl,
  meeting,
  organizer,
  start,
}: {
  attendees: CalendarAttendee[];
  kind: MeetingEmailKind;
  joinUrl: string;
  meeting: CalendarMeeting;
  organizer: CalendarAttendee;
  start: Date;
}) {
  if (kind === "cancellation") {
    return [
      `${organizer.name || organizer.email} canceled ${meeting.title}.`,
      "",
      `Original time: ${formatMeetingDisplayDate(start, meeting.scheduledTimeZone)}`,
      meetingTypeTextLine(meeting),
      ...meetingDetailsTextLines({ attendees, location: meeting.location }),
      `Meeting link: ${joinUrl}`,
      ...agendaTextLines(meeting.agenda),
      ...attachmentTextLines(meeting.attachments, joinUrl),
      "",
      "This calendar cancellation is attached as an ICS update.",
    ].join("\n");
  }

  if (kind === "meeting_confirmation") {
    return [
      `Your meeting ${meeting.title} is scheduled.`,
      "",
      `Time: ${formatMeetingDisplayDate(start, meeting.scheduledTimeZone)}`,
      meetingTypeTextLine(meeting),
      ...meetingDetailsTextLines({ attendees, location: meeting.location }),
      `Join: ${joinUrl}`,
      ...passcodeTextLines(meeting),
      ...agendaTextLines(meeting.agenda),
      ...attachmentTextLines(meeting.attachments, joinUrl),
      "",
      "A calendar file is attached.",
    ].join("\n");
  }

  if (kind === "update") {
    return [
      `${organizer.name || organizer.email} updated ${meeting.title}.`,
      "",
      `Updated time: ${formatMeetingDisplayDate(start, meeting.scheduledTimeZone)}`,
      meetingTypeTextLine(meeting),
      ...meetingDetailsTextLines({ attendees, location: meeting.location }),
      `Join: ${joinUrl}`,
      ...passcodeTextLines(meeting),
      ...agendaTextLines(meeting.agenda),
      ...attachmentTextLines(meeting.attachments, joinUrl),
      "",
      "The corrected calendar invitation is attached as an ICS update.",
    ].join("\n");
  }

  return [
    `${organizer.name || organizer.email} invited you to ${meeting.title}.`,
      "",
      `Time: ${formatMeetingDisplayDate(start, meeting.scheduledTimeZone)}`,
      meetingTypeTextLine(meeting),
      ...meetingDetailsTextLines({ attendees, location: meeting.location }),
      `Join: ${joinUrl}`,
    ...passcodeTextLines(meeting),
    ...agendaTextLines(meeting.agenda),
    ...attachmentTextLines(meeting.attachments, joinUrl),
    "",
    "Enter your name, then enter the room.",
  ].join("\n");
}

function buildHtmlBody({
  attendees,
  kind,
  joinUrl,
  meeting,
  organizer,
  start,
}: {
  attendees: CalendarAttendee[];
  kind: MeetingEmailKind;
  joinUrl: string;
  meeting: CalendarMeeting;
  organizer: CalendarAttendee;
  start: Date;
}) {
  const title = escapeHtml(meeting.title);
  const organizerName = escapeHtml(organizer.name || organizer.email);
  const time = escapeHtml(
    formatMeetingDisplayDate(start, meeting.scheduledTimeZone),
  );
  const isCancellation = kind === "cancellation";
  const isConfirmation = kind === "meeting_confirmation";
  const isUpdate = kind === "update";
  const eyebrow = isCancellation
    ? "Meeting canceled"
    : isConfirmation
      ? "Meeting scheduled"
      : isUpdate
        ? "Meeting updated"
        : "Meeting invitation";
  const intro = isCancellation
    ? `${organizerName} canceled this meeting.`
    : isConfirmation
      ? "Your meeting is scheduled. The calendar file is attached for your records."
      : isUpdate
        ? `${organizerName} updated this meeting. The corrected calendar invitation is attached.`
        : `${organizerName} invited you. Open the link, enter your name, and you're in. Nothing to install.`;
  const durationLabel = escapeHtml(`${meeting.durationMinutes} min`);
  const meetingTypeLabel = escapeHtml(
    meeting.meetingType === "webinar" ? "Webinar" : "Regular meeting",
  );
  // A canceled meeting's passcode is no longer actionable, so it is omitted.
  const passcodeChip = isCancellation ? "" : passcodeHtmlChip(meeting);
  const detailsSection = meetingDetailsHtmlBlock({
    attendees,
    location: meeting.location,
  });
  const agendaSection = agendaHtmlBlock(meeting.agenda);
  const attachmentsSection = attachmentsHtmlBlock(meeting.attachments, joinUrl);
  const action = isCancellation
    ? `<p style="margin:0;color:#5b5b5b;font-size:14px;">Original meeting link:<br /><a href="${joinUrl}" style="color:#C8242A;font-weight:600;word-break:break-all;">${joinUrl}</a></p>`
    : `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto;">
         <tr>
           <td style="border-radius:10px;background:#D92D33;">
             <a href="${joinUrl}" style="display:inline-block;padding:14px 36px;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;letter-spacing:.01em;">Join meeting</a>
           </td>
         </tr>
       </table>
       <p style="margin:16px 0 0;color:#8a8a8a;font-size:12px;">Or copy this link:<br /><a href="${joinUrl}" style="color:#C8242A;word-break:break-all;">${joinUrl}</a></p>`;

  // Table-based layout + inline styles for email-client compatibility (Gmail/Outlook
  // strip <style> blocks and flexbox). Colors mirror the portal design tokens.
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f2f3f3;color:#141414;font-family:Inter,-apple-system,'Segoe UI',Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;">${isCancellation ? "Canceled" : isConfirmation ? "Scheduled" : isUpdate ? "Updated" : "Join"}: ${title}, ${time}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f2f3f3;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;">
            <tr>
              <td style="padding:0 8px 18px;" align="center">
                <span style="font-size:19px;font-weight:800;color:#141414;">OpenMeet</span>
              </td>
            </tr>
            <tr>
              <td style="background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr><td style="height:4px;background:linear-gradient(90deg,#D92D33,#FF474C);font-size:0;line-height:0;">&nbsp;</td></tr>
                  <tr>
                    <td style="padding:32px 32px 8px;" align="center">
                      <p style="margin:0 0 10px;color:#C8242A;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">${eyebrow}</p>
                      <h1 style="margin:0 0 6px;color:#141414;font-size:24px;line-height:1.3;font-weight:800;">${title}</h1>
                      <p style="margin:0;color:#5b5b5b;font-size:14px;">Hosted by ${organizerName}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:20px 32px 6px;" align="center">
                      <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto;">
                        <tr>
                          <td style="background:#FFEDEE;border-radius:999px;padding:8px 16px;">
                            <span style="color:#C8242A;font-size:13px;font-weight:700;">🗓 ${time}</span>
                          </td>
                          <td style="width:8px;font-size:0;">&nbsp;</td>
                          <td style="background:#f2f3f3;border-radius:999px;padding:8px 16px;">
                            <span style="color:#5b5b5b;font-size:13px;font-weight:700;">⏱ ${durationLabel}</span>
                          </td>
                          <td style="width:8px;font-size:0;">&nbsp;</td>
                          <td style="background:#f2f3f3;border-radius:999px;padding:8px 16px;">
                            <span style="color:#5b5b5b;font-size:13px;font-weight:700;">${meetingTypeLabel}</span>
                          </td>
                          ${passcodeChip}
                        </tr>
                      </table>
                    </td>
                  </tr>
                  ${detailsSection}
                  ${agendaSection}
                  ${attachmentsSection}
                  <tr>
                    <td style="padding:26px 32px 30px;" align="center">
                      ${action}
                    </td>
                  </tr>
                  <tr>
                    <td style="border-top:1px solid #f2f3f3;padding:18px 32px;color:#8a8a8a;font-size:13px;line-height:1.6;" align="center">
                      ${intro}<br />${
                        isCancellation
                          ? "A calendar file (.ics) is attached. Open it to remove this from your calendar."
                          : "A calendar file (.ics) is attached. Open it to add this to your calendar."
                      }
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 8px 0;" align="center">
                <p style="margin:0;color:#8a8a8a;font-size:12px;">Sent by OpenMeet.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function createMimeMessage({
  attendees,
  calendarTimestamp,
  kind = "invite",
  messageId,
  meeting,
  organizer,
  sequence,
  smtp,
  to,
}: SendMeetingInviteEmailOptions & { smtp: SmtpConfig }) {
  const fromHeader = smtp.fromHeader;
  const start = getMeetingStart(meeting, calendarTimestamp ?? new Date());
  const end = getMeetingEnd(start, meeting.durationMinutes);
  const joinUrl = getMeetingJoinUrl(
    meeting.slug,
    kind === "invite" || kind === "update" ? to.inviteToken : null,
  );
  const mixedBoundary = `mixed-${crypto.randomUUID()}`;
  const alternativeBoundary = `alt-${crypto.randomUUID()}`;
  const method: CalendarMethod = kind === "cancellation" ? "CANCEL" : "REQUEST";
  const subjectPrefix =
    kind === "cancellation"
      ? "Canceled"
      : kind === "meeting_confirmation"
        ? "Scheduled"
        : kind === "update"
          ? "Updated"
        : meeting.scheduledAt
          ? "Invitation"
          : "Join now";
  const subject = `${subjectPrefix}: ${meeting.title} at ${formatMeetingDisplayDate(
    start,
    meeting.scheduledTimeZone,
  )}`;
  const recipientCalendarToken =
    kind === "invite" || kind === "update" ? to.inviteToken : null;
  const ics = buildMeetingIcs({
    attendees,
    meeting,
    method,
    recipientJoinValue: recipientCalendarToken,
    organizer,
    sequence,
    startOverride: start,
    timestampOverride: calendarTimestamp,
  });
  const textBody = buildTextBody({ attendees, joinUrl, kind, meeting, organizer, start });
  const htmlBody = buildHtmlBody({ attendees, joinUrl, kind, meeting, organizer, start });
  const attachmentName =
    kind === "cancellation"
      ? "cancel.ics"
      : kind === "meeting_confirmation"
        ? "meeting.ics"
        : "invite.ics";
  const safeMessageId = normalizeDeliveryIdempotencyKey(messageId);
  const lines = [
    `From: ${fromHeader}`,
    `To: ${to.name ? `${encodeHeader(to.name)} <${to.email}>` : to.email}`,
    `Subject: ${encodeHeader(subject)}`,
    "MIME-Version: 1.0",
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${safeMessageId || crypto.randomUUID()}@example.com>`,
    ...smtpIdempotencyHeaders(messageId),
    `Content-Type: multipart/mixed; boundary="${mixedBoundary}"`,
    "",
    `--${mixedBoundary}`,
    `Content-Type: multipart/alternative; boundary="${alternativeBoundary}"`,
    "",
    `--${alternativeBoundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    chunkBase64(textBody),
    `--${alternativeBoundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    chunkBase64(htmlBody),
    `--${alternativeBoundary}--`,
    `--${mixedBoundary}`,
    `Content-Type: text/calendar; method=${method}; charset=UTF-8; name="${attachmentName}"`,
    "Content-Transfer-Encoding: base64",
    `Content-Disposition: attachment; filename="${attachmentName}"`,
    "",
    chunkBase64(ics),
    `--${mixedBoundary}--`,
    "",
  ];

  return {
    end,
    from: smtp.fromAddress,
    message: lines.join("\r\n"),
    to: to.email,
  };
}

function buildCalendarEventConfirmationContent(
  options: SendCalendarEventConfirmationEmailOptions,
) {
  const time = formatMeetingDisplayDate(options.event.startsAt, null);
  const subject = `Scheduled: ${options.event.title} at ${time}`;
  const location = options.event.location?.trim();
  const text = [
    `Your calendar event ${options.event.title} is scheduled.`,
    "",
    `Time: ${time}`,
    ...(location ? [`Location: ${location}`] : []),
    "",
    "A calendar file is attached.",
  ].join("\n");
  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f2f3f3;color:#141414;font-family:Inter,-apple-system,'Segoe UI',Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f2f3f3;padding:40px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;">
            <tr>
              <td style="padding:32px;" align="center">
                <p style="margin:0 0 10px;color:#C8242A;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">Event scheduled</p>
                <h1 style="margin:0 0 14px;color:#141414;font-size:24px;line-height:1.3;font-weight:800;">${escapeHtml(options.event.title)}</h1>
                <p style="margin:0;color:#5b5b5b;font-size:14px;">${escapeHtml(time)}</p>
                ${location ? `<p style="margin:8px 0 0;color:#5b5b5b;font-size:14px;">${escapeHtml(location)}</p>` : ""}
                <p style="margin:24px 0 0;color:#8a8a8a;font-size:13px;line-height:1.6;">Your event is saved in OpenMeet. A calendar file (.ics) is attached.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  const ics = buildStandaloneCalendarEventIcs({
    attendees: options.attendees,
    event: options.event,
    organizer: options.organizer,
    timestampOverride: options.calendarTimestamp,
  });

  return { html, ics, subject, text };
}

function createCalendarEventConfirmationMimeMessage(
  options: SendCalendarEventConfirmationEmailOptions,
  smtp: SmtpConfig,
) {
  const { html, ics, subject, text } =
    buildCalendarEventConfirmationContent(options);
  const mixedBoundary = `mixed-${crypto.randomUUID()}`;
  const alternativeBoundary = `alt-${crypto.randomUUID()}`;
  const safeMessageId = normalizeDeliveryIdempotencyKey(options.messageId);
  const lines = [
    `From: ${smtp.fromHeader}`,
    `To: ${
      options.to.name
        ? `${encodeHeader(options.to.name)} <${options.to.email}>`
        : options.to.email
    }`,
    `Subject: ${encodeHeader(subject)}`,
    "MIME-Version: 1.0",
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${safeMessageId || crypto.randomUUID()}@example.com>`,
    ...smtpIdempotencyHeaders(options.messageId),
    `Content-Type: multipart/mixed; boundary="${mixedBoundary}"`,
    "",
    `--${mixedBoundary}`,
    `Content-Type: multipart/alternative; boundary="${alternativeBoundary}"`,
    "",
    `--${alternativeBoundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    chunkBase64(text),
    `--${alternativeBoundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    chunkBase64(html),
    `--${alternativeBoundary}--`,
    `--${mixedBoundary}`,
    'Content-Type: text/calendar; method=REQUEST; charset=UTF-8; name="event.ics"',
    "Content-Transfer-Encoding: base64",
    'Content-Disposition: attachment; filename="event.ics"',
    "",
    chunkBase64(ics),
    `--${mixedBoundary}--`,
    "",
  ];

  return {
    from: smtp.fromAddress,
    message: lines.join("\r\n"),
    to: options.to.email,
  };
}

class SmtpSession {
  private buffer = "";
  private pending:
    | {
        reject: (reason?: unknown) => void;
        resolve: (value: string) => void;
      }
    | undefined;

  constructor(private readonly socket: Socket) {
    socket.setEncoding("utf8");
    socket.on("data", (chunk) => {
      this.buffer += chunk;
      this.flush();
    });
    socket.on("error", (error) => {
      this.pending?.reject(error);
      this.pending = undefined;
    });
    socket.on("close", () => {
      this.pending?.reject(new Error("SMTP connection closed before a response."));
      this.pending = undefined;
    });
  }

  static async connect(config: Pick<SmtpConfig, "host" | "port" | "timeoutMs" | "tls">) {
    const options = { host: config.host, port: config.port };
    const socket = config.tls
      ? connectTls({ ...options, rejectUnauthorized: true, servername: isIP(config.host) ? undefined : config.host })
      : createConnection(options);
    socket.setTimeout(config.timeoutMs, () => {
      socket.destroy(new Error(`SMTP connection timed out after ${config.timeoutMs}ms.`));
    });
    const session = new SmtpSession(socket);

    try {
      await new Promise<void>((resolve, reject) => {
        socket.once(config.tls ? "secureConnect" : "connect", resolve);
        socket.once("error", reject);
      });
      await session.expect([220]);
    } catch (error) {
      socket.destroy();
      throw error;
    }

    return session;
  }

  private flush() {
    if (!this.pending) {
      return;
    }

    let hasFinalLine = false;

    for (const line of this.buffer.split(/\r?\n/)) {
      if (/^\d{3} /.test(line)) {
        hasFinalLine = true;
        break;
      }
    }

    if (!hasFinalLine) {
      return;
    }

    const response = this.buffer;
    const { resolve } = this.pending;

    this.buffer = "";
    this.pending = undefined;
    resolve(response);
  }

  private readResponse() {
    return new Promise<string>((resolve, reject) => {
      this.pending = { reject, resolve };
      this.flush();
    });
  }

  async expect(expectedCodes: number[]) {
    const response = await this.readResponse();
    const code = Number(response.slice(0, 3));

    if (!expectedCodes.includes(code)) {
      throw new SmtpResponseError(response, code);
    }

    return response;
  }

  async command(command: string, expectedCodes: number[]) {
    this.socket.write(`${command}\r\n`);
    return this.expect(expectedCodes);
  }

  async data(message: string) {
    this.socket.write("DATA\r\n");
    await this.expect([354]);
    this.socket.write(`${message.replace(/^\./gm, "..")}\r\n.\r\n`);
    await this.expect([250]);
  }

  async close() {
    if (this.socket.destroyed) {
      return;
    }

    try {
      await this.command("QUIT", [221]);
    } finally {
      if (!this.socket.destroyed) {
        this.socket.end();
      }
    }
  }

  destroy() {
    this.socket.destroy();
  }
}

async function sendSmtpMessage(
  config: SmtpConfig,
  { from, message, to }: SmtpMessage,
  beforeData?: () => Promise<void>,
) {
  const session = await SmtpSession.connect(config);
  let sent = false;

  try {
    await session.command("EHLO openmeet.local", [250]);
    await session.command(`MAIL FROM:<${from}>`, [250]);
    await session.command(`RCPT TO:<${to}>`, [250, 251]);
    await beforeData?.();
    await session.data(message);
    sent = true;
  } finally {
    if (sent) {
      try {
        // DATA's 250 response is the delivery handoff. A later QUIT failure
        // must not turn an accepted message into a retry and duplicate it.
        await session.close();
      } catch {
        session.destroy();
      }
    } else {
      session.destroy();
    }
  }
}

export async function sendMeetingInviteEmail(
  options: SendMeetingInviteEmailOptions,
) {
  const resend = getResendConfig();

  if (resend) {
    return sendResendMessage(resend, options);
  }

  const smtp = getSmtpConfig();

  if (!smtp) {
    if (process.env.NODE_ENV === "production") {
      throw new MeetingEmailConfigurationError(
        "OPENMEET_SMTP_HOST is required for production meeting email delivery.",
      );
    }

    const start = getMeetingStart(options.meeting);
    return {
      endsAt: getMeetingEnd(start, options.meeting.durationMinutes),
      skipped: true,
    };
  }

  const { end, ...message } = createMimeMessage({ ...options, smtp });

  await sendSmtpMessage(smtp, message, options.beforeSmtpData);

  return { endsAt: end, skipped: false };
}

export async function sendCalendarEventConfirmationEmail(
  options: SendCalendarEventConfirmationEmailOptions,
) {
  const resend = getResendConfig();

  if (resend) {
    const { html, ics, subject, text } =
      buildCalendarEventConfirmationContent(options);
    const response = await fetch("https://api.resend.com/emails", {
      body: JSON.stringify({
        attachments: [
          {
            content: Buffer.from(ics, "utf8").toString("base64"),
            filename: "event.ics",
          },
        ],
        from: resend.from,
        html,
        subject,
        text,
        to: [options.to.email],
      }),
      headers: resendRequestHeaders(resend.apiKey, options.messageId),
      method: "POST",
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new ResendResponseError(await response.text(), response.status);
    }

    return { endsAt: options.event.endsAt, skipped: false };
  }

  const smtp = getSmtpConfig();

  if (!smtp) {
    if (process.env.NODE_ENV === "production") {
      throw new MeetingEmailConfigurationError(
        "OPENMEET_SMTP_HOST is required for production calendar email delivery.",
      );
    }

    return { endsAt: options.event.endsAt, skipped: true };
  }

  await sendSmtpMessage(
    smtp,
    createCalendarEventConfirmationMimeMessage(options, smtp),
    options.beforeSmtpData,
  );

  return { endsAt: options.event.endsAt, skipped: false };
}

export async function sendPortalNotificationEmail(
  options: SendPortalNotificationEmailOptions,
) {
  const resend = getResendConfig();

  if (resend) {
    const portalUrl = new URL(
      normalizeNotificationHref(options.href),
      `${getPortalOrigin()}/`,
    ).toString();
    const text = `${options.body}\n\nOpen in OpenMeet: ${portalUrl}`;
    const response = await fetch("https://api.resend.com/emails", {
      body: JSON.stringify({
        from: resend.from,
        subject: options.subject,
        text,
        to: [options.to],
      }),
      headers: resendRequestHeaders(resend.apiKey, options.messageId),
      method: "POST",
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new ResendResponseError(await response.text(), response.status);
    }

    return { skipped: false };
  }

  const smtp = getSmtpConfig();

  if (!smtp) {
    if (process.env.NODE_ENV === "production") {
      throw new MeetingEmailConfigurationError(
        "OPENMEET_SMTP_HOST is required for production notification email delivery.",
      );
    }

    return { skipped: true };
  }

  await sendSmtpMessage(
    smtp,
    createPortalNotificationMimeMessage(options, smtp),
    options.beforeSmtpData,
  );

  return { skipped: false };
}

function createUserComposedMimeMessage(
  options: SendUserComposedEmailOptions,
  smtp: SmtpConfig,
) {
  const safeMessageId = normalizeDeliveryIdempotencyKey(options.messageId);
  const lines = [
    `From: ${smtp.fromHeader}`,
    `To: ${options.to}`,
    `Reply-To: ${encodeHeader(options.replyToName)} <${options.replyToEmail}>`,
    `Subject: ${encodeHeader(options.subject)}`,
    "MIME-Version: 1.0",
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${safeMessageId || crypto.randomUUID()}@example.com>`,
    ...smtpIdempotencyHeaders(options.messageId),
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    chunkBase64(options.body),
    "",
  ];

  return {
    from: smtp.fromAddress,
    message: lines.join("\r\n"),
    to: options.to,
  };
}

export async function sendUserComposedEmail(options: SendUserComposedEmailOptions) {
  const resend = getResendConfig();

  if (resend) {
    const response = await fetch("https://api.resend.com/emails", {
      body: JSON.stringify({
        from: resend.from,
        reply_to: options.replyToEmail,
        subject: options.subject,
        text: options.body,
        to: [options.to],
      }),
      headers: resendRequestHeaders(resend.apiKey, options.messageId),
      method: "POST",
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new ResendResponseError(await response.text(), response.status);
    }

    return { skipped: false };
  }

  const smtp = getSmtpConfig();

  if (!smtp) {
    if (process.env.NODE_ENV === "production") {
      throw new MeetingEmailConfigurationError(
        "OPENMEET_SMTP_HOST is required for production email delivery.",
      );
    }

    // Outside production an unconfigured mailer is normal. Report the skip so
    // the confirmation never claims an email was delivered when it was not.
    return { skipped: true };
  }

  await sendSmtpMessage(
    smtp,
    createUserComposedMimeMessage(options, smtp),
    options.beforeSmtpData,
  );

  return { skipped: false };
}

export async function sendRecordingReadyEmail(
  options: SendRecordingReadyEmailOptions,
) {
  const resend = getResendConfig();

  if (resend) {
    const { html, subject, text } = buildRecordingReadyEmailContent(options);
    const response = await fetch("https://api.resend.com/emails", {
      body: JSON.stringify({
        from: resend.from,
        html,
        subject,
        text,
        to: [options.to],
      }),
      headers: resendRequestHeaders(resend.apiKey, options.messageId),
      method: "POST",
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new ResendResponseError(await response.text(), response.status);
    }

    return { skipped: false };
  }

  const smtp = getSmtpConfig();

  if (!smtp) {
    if (process.env.NODE_ENV === "production") {
      throw new MeetingEmailConfigurationError(
        "OPENMEET_SMTP_HOST is required for production recording-ready email delivery.",
      );
    }

    return { skipped: true };
  }

  await sendSmtpMessage(
    smtp,
    createRecordingReadyMimeMessage(options, smtp),
    options.beforeSmtpData,
  );

  return { skipped: false };
}

export async function sendMeetingInviteEmails({
  attendees,
  meeting,
  organizer,
  recipients,
}: {
  attendees: CalendarAttendee[];
  meeting: CalendarMeeting;
  organizer: CalendarAttendee;
  recipients?: CalendarAttendee[];
}) {
  const targets = recipients ?? attendees;

  await Promise.all(
    targets.map((to) =>
      sendMeetingInviteEmail({
        attendees,
        meeting,
        organizer,
        to,
      }),
    ),
  );
}

export async function sendMeetingCancellationEmails({
  attendees,
  meeting,
  organizer,
}: {
  attendees: CalendarAttendee[];
  meeting: CalendarMeeting;
  organizer: CalendarAttendee;
}) {
  await Promise.all(
    attendees.map((to) =>
      sendMeetingInviteEmail({
        attendees,
        kind: "cancellation",
        meeting,
        organizer,
        to,
      }),
    ),
  );
}
