import { hashPassword } from "better-auth/crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  normalizeRecordingId,
  visibleRecordingWhere,
} from "@/app/api/recordings/access";
import {
  describeRecordingPasswordPolicy,
  MAX_RECORDING_PASSWORD_LENGTH,
  MIN_RECORDING_PASSWORD_LENGTH,
} from "@/app/api/recordings/password-policy";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

interface RecordingPasswordRouteContext {
  params: Promise<{ recordingId: string }>;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { headers: NO_STORE_HEADERS, status },
  );
}

async function resolveOrganizerRecording(recordingId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: errorResponse("Unauthorized", 401) } as const;
  }

  const recording = await prisma.recording.findFirst({
    select: {
      id: true,
      meeting: { select: { organizerId: true, slug: true } },
    },
    where: visibleRecordingWhere(user, recordingId),
  });

  if (!recording) {
    return { error: errorResponse("Recording not found", 404) } as const;
  }

  if (
    user.sessionScope === "invite" ||
    recording.meeting.organizerId !== user.id
  ) {
    return {
      error: errorResponse(
        "Only the meeting organizer can change the recording password.",
        403,
      ),
    } as const;
  }

  return { recording } as const;
}

function finish(slug: string) {
  revalidatePath("/recordings");
  revalidatePath(`/m/${slug}`);
  revalidatePath(`/m/${slug}/notes`);
}

export async function PUT(
  request: Request,
  context: RecordingPasswordRouteContext,
) {
  const { recordingId: rawRecordingId } = await context.params;
  const recordingId = normalizeRecordingId(rawRecordingId);
  if (!recordingId) {
    return errorResponse("Recording not found", 404);
  }

  let password: unknown;
  try {
    const body = (await request.json()) as { password?: unknown };
    password = body.password;
  } catch {
    return errorResponse("A password is required.", 400);
  }

  if (typeof password !== "string") {
    return errorResponse("A password is required.", 400);
  }

  const trimmed = password.trim();
  if (
    trimmed.length < MIN_RECORDING_PASSWORD_LENGTH ||
    trimmed.length > MAX_RECORDING_PASSWORD_LENGTH
  ) {
    return errorResponse(describeRecordingPasswordPolicy(), 400);
  }

  const resolved = await resolveOrganizerRecording(recordingId);
  if ("error" in resolved) {
    return resolved.error;
  }

  // Same hashing the portal already uses for account credentials, so recording
  // passwords never introduce a second, weaker scheme.
  const passwordHash = await hashPassword(trimmed);

  await prisma.recording.updateMany({
    data: { passwordHash },
    where: { deletedAt: null, id: resolved.recording.id },
  });

  finish(resolved.recording.meeting.slug);
  return NextResponse.json(
    { passwordProtected: true },
    { headers: NO_STORE_HEADERS },
  );
}

export async function DELETE(
  _request: Request,
  context: RecordingPasswordRouteContext,
) {
  const { recordingId: rawRecordingId } = await context.params;
  const recordingId = normalizeRecordingId(rawRecordingId);
  if (!recordingId) {
    return errorResponse("Recording not found", 404);
  }

  const resolved = await resolveOrganizerRecording(recordingId);
  if ("error" in resolved) {
    return resolved.error;
  }

  await prisma.recording.updateMany({
    data: { passwordHash: null },
    where: { deletedAt: null, id: resolved.recording.id },
  });

  finish(resolved.recording.meeting.slug);
  return NextResponse.json(
    { passwordProtected: false },
    { headers: NO_STORE_HEADERS },
  );
}
