import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { isJsonRequest, readBoundedText } from "@/lib/http/request";
import { isMultiTenant } from "@/lib/identity-config";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { ingestRecordings } from "@/lib/recordings-ingest";

export const runtime = "nodejs";

const id = z.string().trim().min(1).max(200).optional();
const input = z.strictObject({ meetingId: id, slug: id });

function isBearerAuthorized(request: Request) {
  const secret = process.env.RECORDINGS_INGEST_SECRET;
  if (!secret || (isMultiTenant() && secret.length < 32)) return false;
  const supplied = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const operator = isBearerAuthorized(request);
  // Legacy disk imports scan a deployment-wide directory. Only the operator
  // may trigger them or see the file list on a shared installation.
  if (!operator && isMultiTenant()) return json({ error: "Not found" }, 404);
  const user = operator ? null : await getCurrentUser();
  if (!operator && !user) return json({ error: "Unauthorized" }, 401);

  const raw = await readBoundedText(request, 4096);
  if (raw === null) return json({ error: "Payload too large" }, 413);
  if (raw && !isJsonRequest(request)) return json({ error: "Expected JSON" }, 415);
  let body: unknown = {};
  try {
    if (raw) body = JSON.parse(raw);
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  const parsed = input.safeParse(body);
  if (!parsed.success) return json({ error: "Invalid recording import" }, 400);
  const { meetingId, slug } = parsed.data;
  if (user && !meetingId && !slug) {
    return json({ error: "A meetingId or slug is required for session ingest." }, 400);
  }
  const meeting = meetingId || slug
    ? await prisma.meeting.findFirst({
        select: { id: true },
        where: { id: meetingId, slug, ...(user ? visibleMeetingWhereForUser(user) : {}) },
      })
    : null;
  if ((meetingId || slug) && !meeting) return json({ error: "Meeting not found" }, 404);

  const result = await ingestRecordings(meeting ? { meetingIds: [meeting.id] } : undefined);
  const status = result.failed.length > 0 ? 207 : 200;
  if (operator) return json(result, status);
  return json({
    failed: result.failed.map(() => ({ reason: "Recording import failed." })),
    matchedFiles: result.matchedFiles,
    skippedExisting: result.skippedExisting,
    uploaded: result.uploaded,
  }, status);
}
