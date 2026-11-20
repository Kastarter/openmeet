import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { visibleMeetingWhereForUser } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import { ingestRecordings } from "@/lib/recordings-ingest";

export const runtime = "nodejs";

function isBearerAuthorized(request: Request) {
  const secret = process.env.RECORDINGS_INGEST_SECRET;

  if (!secret) {
    return false;
  }

  return request.headers.get("authorization") === `Bearer ${secret}`;
}

async function readJsonBody(request: Request) {
  const contentType = request.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    return {};
  }

  return (await request.json()) as {
    meetingId?: unknown;
    slug?: unknown;
  };
}

async function findRequestedMeeting(body: Awaited<ReturnType<typeof readJsonBody>>) {
  const meetingId = typeof body.meetingId === "string" ? body.meetingId.trim() : "";
  const slug = typeof body.slug === "string" ? body.slug.trim() : "";

  if (!meetingId && !slug) {
    return { meeting: null, scoped: false };
  }

  const meeting = await prisma.meeting.findUnique({
    select: { id: true },
    where: meetingId ? { id: meetingId } : { slug },
  });

  return { meeting, scoped: true };
}

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  const { meeting, scoped } = await findRequestedMeeting(body);

  if (isBearerAuthorized(request)) {
    if (scoped && !meeting) {
      return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
    }

    const result = await ingestRecordings(
      meeting ? { meetingIds: [meeting.id] } : undefined,
    );
    const status = result.failed.length > 0 ? 207 : 200;

    return NextResponse.json(result, { status });
  }

  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!scoped) {
    return NextResponse.json(
      { error: "A meetingId or slug is required for session ingest." },
      { status: 400 },
    );
  }

  if (!meeting) {
    return NextResponse.json({ error: "Meeting not found" }, { status: 404 });
  }

  const visibleMeeting = await prisma.meeting.findFirst({
    select: { id: true },
    where: {
      AND: [{ id: meeting.id }, visibleMeetingWhereForUser(user)],
    },
  });

  if (!visibleMeeting) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const result = await ingestRecordings({ meetingIds: [meeting.id] });
  const status = result.failed.length > 0 ? 207 : 200;

  return NextResponse.json(result, { status });
}
