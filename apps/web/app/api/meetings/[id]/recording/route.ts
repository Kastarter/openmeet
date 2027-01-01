import { after, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { resolveMeetingCallAccess } from "@/lib/meeting-call-access";
import { readBoundedText } from "@/lib/http/request";
import { prisma } from "@/lib/prisma";
import { consumeRateLimit, rateLimitResponseHeaders } from "@/lib/rate-limit";
import { maxRecordingSeconds, recordingMode } from "@/lib/recording/config";
import { RECORDING_DISABLED_MESSAGE, recordingPermission } from "@/lib/recording/live-recording.mjs";
import {
  getActiveRecording,
  getRecentlyEndedRecording,
  isRecordingAllowedForMeeting,
  RecordingError,
  startMeetingRecording,
  stopMeetingRecording,
} from "@/lib/recording/live-recordings";

export const runtime = "nodejs";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" } as const;

const START_RATE_LIMIT = { limit: 20, scope: "recording-start", windowMs: 60 * 60 * 1000 };

const bodySchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("start"),
      contentType: z.string().trim().max(100).optional(),
      slug: z.string().trim().min(1).max(200),
    })
    .strict(),
  z
    .object({
      action: z.literal("stop"),
      durationSeconds: z.number().finite().min(0).max(48 * 3600).optional(),
      recordingId: z.string().trim().min(1).max(200).optional(),
      slug: z.string().trim().min(1).max(200),
    })
    .strict(),
]);

type RouteContext = { params: Promise<{ id: string }> };

function json(body: unknown, status = 200, headers?: HeadersInit) {
  return NextResponse.json(body, { headers: { ...NO_STORE_HEADERS, ...headers }, status });
}

function recordingErrorResponse(error: RecordingError) {
  return json({ error: error.code, message: error.message, ...error.detail }, error.status);
}

/**
 * Recording state for everyone in the call (the "Recording" indicator,
 * including for people who join mid-recording): `active` is the live
 * capture or null.
 */
export async function GET(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return json({ error: "unauthorized" }, 401);

  const meetingId = (await params).id.trim();
  const slug = new URL(request.url).searchParams.get("slug")?.trim() ?? "";
  if (!meetingId || !slug || meetingId.length > 200 || slug.length > 200) {
    return json({ error: "invalid_request" }, 400);
  }

  const access = await resolveMeetingCallAccess(user, meetingId, slug);
  if (!access.ok) {
    return json({ error: access.error }, access.error === "not_found" ? 404 : 403);
  }

  const mode = recordingMode();
  const organizationAllowed = mode === "off" ? true : await isRecordingAllowedForMeeting(access.meetingId);
  const canRecord = recordingPermission({ mode, organizationAllowed, role: access.role }).allowed;
  return json({
    active: mode === "off" ? null : await getActiveRecording(access.meetingId),
    canRecord,
    // An org admin turned recording off: the control is hidden for everyone.
    disabledByOrganization: !organizationAllowed,
    // Hosts only: how the last capture ended (a failure reason is operational detail).
    lastEnded: canRecord ? await getRecentlyEndedRecording(access.meetingId) : null,
    maxSeconds: maxRecordingSeconds(),
    mode,
  });
}

/** Host only. Stop also answers after the meeting ended, so a final stop is never lost. */
async function hostAccess(user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>, meetingId: string, slug: string, allowEnded: boolean) {
  const access = await resolveMeetingCallAccess(user, meetingId, slug);
  if (access.ok) {
    return access.role === "host"
      ? { meetingId: access.meetingId, ok: true as const, slug: access.slug }
      : { error: "host_required", ok: false as const, status: 403 };
  }
  if (allowEnded && access.error === "ended" && user.sessionScope !== "invite") {
    const meeting = await prisma.meeting.findFirst({
      select: { id: true, slug: true },
      where: { id: meetingId, organizationId: user.organizationId, organizerId: user.id, slug },
    });
    if (meeting) return { meetingId: meeting.id, ok: true as const, slug: meeting.slug };
  }
  return {
    error: access.error,
    ok: false as const,
    status: access.error === "not_found" ? 404 : 403,
  };
}

export async function POST(request: Request, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return json({ error: "unauthorized" }, 401);

  // `navigator.sendBeacon` (stop on page hide) posts text/plain, so parse the
  // text whatever the content type says.
  const text = await readBoundedText(request, 4096).catch(() => "");
  if (text === null) return json({ error: "payload_too_large" }, 413);
  let raw: unknown = null;
  try {
    raw = JSON.parse(text);
  } catch {
    raw = null;
  }
  const parsed = bodySchema.safeParse(raw);
  const meetingId = (await params).id.trim();
  if (!parsed.success || !meetingId || meetingId.length > 200) {
    return json({ error: "invalid_request" }, 400);
  }

  const body = parsed.data;
  const access = await hostAccess(user, meetingId, body.slug, body.action === "stop");
  if (!access.ok) return json({ error: access.error }, access.status);

  try {
    if (body.action === "start") {
      // Refuse before spending a rate-limit slot; startMeetingRecording checks again.
      if (recordingMode() !== "off" && !(await isRecordingAllowedForMeeting(access.meetingId))) {
        return json({ error: "recording_disabled", message: RECORDING_DISABLED_MESSAGE }, 403);
      }
      const rateLimit = await consumeRateLimit({
        ...START_RATE_LIMIT,
        headers: request.headers,
        userId: user.id,
      });
      if (!rateLimit.allowed) {
        return json(
          { error: "rate_limited", message: "Recording was started many times recently. Try again later." },
          429,
          rateLimitResponseHeaders(rateLimit),
        );
      }
      const started = await startMeetingRecording({
        contentType: body.contentType,
        meetingId: access.meetingId,
        slug: access.slug,
        userId: user.id,
      });
      return json({ recording: started });
    }

    const stopped = await stopMeetingRecording({
      meetingId: access.meetingId,
      recordingId: body.recordingId,
      reportedDurationSeconds: body.durationSeconds ?? null,
    });
    if (stopped?.finalize) after(stopped.finalize);
    return json({ stopped: Boolean(stopped), recordingId: stopped?.id ?? null });
  } catch (error) {
    if (error instanceof RecordingError) return recordingErrorResponse(error);
    throw error;
  }
}
