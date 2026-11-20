import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { visibleMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import {
  enqueueMeetingGeneration,
  expireStaleAiGenerations,
} from "@/lib/ai/pipeline";
import { describeUnavailableAiGenerationSource } from "@/lib/ai/generation-source.mjs";
import { resolveAiNotesLanguage } from "@/lib/ai/notes-language";
import {
  requireSelectableNotesTemplateIdentifier,
  resolveNotesTemplateForGeneration,
} from "@/lib/ai/templates.server";
import {
  consumeRateLimit,
  rateLimitResponseHeaders,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

type ProcessRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

async function authorize() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  return { user };
}

function normalizeActionItems(value: unknown) {
  return Array.isArray(value) ? value : [];
}

async function readRequestedTemplate(request: Request) {
  const contentType = request.headers.get("content-type");

  if (!contentType?.includes("application/json")) {
    return undefined;
  }

  const body = (await request.json()) as { template?: unknown };

  if (body.template == null) {
    return undefined;
  }

  if (typeof body.template !== "string" || !body.template.trim()) {
    throw new Error("Unsupported notes template.");
  }

  return body.template.trim();
}

type AuthorizedRequest = NonNullable<Awaited<ReturnType<typeof authorize>>>;

function meetingWhereForAuth(auth: AuthorizedRequest, meetingId: string) {
  return visibleMeetingByIdWhere(auth.user, meetingId);
}

function meetingWhereForMutation(auth: AuthorizedRequest, meetingId: string) {
  return { id: meetingId, organizerId: auth.user.id };
}

async function readMeetingAiState(meetingId: string, auth: AuthorizedRequest) {
  await expireStaleAiGenerations();

  const meeting = await prisma.meeting.findFirst({
    select: {
      enhancedNotes: {
        include: {
          editedBy: {
            select: {
              name: true,
            },
          },
        },
      },
      id: true,
      notesTemplate: true,
      organizer: {
        select: {
          preferredLanguage: true,
        },
      },
      transcript: true,
    },
    where: meetingWhereForAuth(auth, meetingId),
  });

  if (!meeting) {
    return null;
  }

  return {
    enhancedNotes: meeting.enhancedNotes
      ? {
          actionItems: normalizeActionItems(meeting.enhancedNotes.actionItems),
          contentMd: meeting.enhancedNotes.contentMd,
          editedAt: meeting.enhancedNotes.editedAt?.toISOString() ?? null,
          editedByName: meeting.enhancedNotes.editedBy?.name ?? null,
          error: meeting.enhancedNotes.error,
          provider: meeting.enhancedNotes.provider,
          status: meeting.enhancedNotes.status,
          summaryMd: meeting.enhancedNotes.summaryMd,
          template: meeting.enhancedNotes.template,
          updatedAt: meeting.enhancedNotes.updatedAt.toISOString(),
          version: meeting.enhancedNotes.version,
        }
      : null,
    notesTemplate: meeting.notesTemplate,
    preferredLanguage: resolveAiNotesLanguage(
      meeting.enhancedNotes,
      meeting.organizer.preferredLanguage,
    ),
    transcript: meeting.transcript
      ? {
          createdAt: meeting.transcript.createdAt.toISOString(),
          provider: meeting.transcript.provider,
          text: meeting.transcript.text,
        }
      : null,
  };
}

const LEGACY_WORKER_PENDING_ERROR = "AI processing runs on the Mac worker.";

async function failLegacyWorkerPending(meetingId: string, error: string) {
  return prisma.$transaction(async (transaction) => {
    await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${meetingId}))::text`;

    const updated = await transaction.enhancedNotes.updateMany({
      data: {
        error,
        generationStartedAt: null,
        status: "failed",
        version: { increment: 1 },
      },
      where: {
        error: LEGACY_WORKER_PENDING_ERROR,
        generationId: null,
        meetingId,
        provider: "worker",
        status: "pending",
      },
    });

    return updated.count;
  });
}

async function forbiddenOrNotFound(meetingId: string) {
  const meeting = await prisma.meeting.findUnique({
    select: { id: true },
    where: { id: meetingId },
  });

  return NextResponse.json(
    { error: meeting ? "Forbidden" : "Meeting not found" },
    { status: meeting ? 403 : 404 },
  );
}

export async function GET(request: Request, context: ProcessRouteContext) {
  void request;
  const auth = await authorize();

  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const state = await readMeetingAiState(id, auth);

  if (!state) {
    return forbiddenOrNotFound(id);
  }

  return NextResponse.json(state);
}

export async function POST(request: Request, context: ProcessRouteContext) {
  const auth = await authorize();

  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let notesTemplate: string | undefined;

  try {
    notesTemplate = await readRequestedTemplate(request);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid notes template.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    const meeting = await prisma.meeting.findFirst({
      select: {
        id: true,
        notesTemplate: true,
        recordings: {
          select: {
            status: true,
          },
        },
        slug: true,
        transcript: {
          select: {
            text: true,
          },
        },
      },
      where: meetingWhereForMutation(auth, id),
    });

    if (!meeting) {
      return forbiddenOrNotFound(id);
    }

    if (notesTemplate) {
      try {
        notesTemplate = await requireSelectableNotesTemplateIdentifier({
          allowStoredTemplate: meeting.notesTemplate,
          ownerId: auth.user.id,
          value: notesTemplate,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Invalid notes template.";
        return NextResponse.json({ error: message }, { status: 400 });
      }
    }

    const rateLimit = await consumeRateLimit({
      ...RATE_LIMIT_POLICIES.regeneration,
      headers: request.headers,
      userId: auth.user.id,
    });

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: RATE_LIMIT_MESSAGES.regeneration },
        {
          headers: rateLimitResponseHeaders(rateLimit),
          status: 429,
        },
      );
    }

    if (meeting.transcript?.text.trim()) {
      const job = await enqueueMeetingGeneration(meeting.id, {
        notesTemplate,
      });
      revalidatePath("/");
      revalidatePath("/notes");
      revalidatePath("/todos");
      revalidatePath(`/m/${meeting.slug}`);
      revalidatePath(`/m/${meeting.slug}/notes`);

      const state = await readMeetingAiState(id, auth);
      return NextResponse.json(
        {
          generationJobId: job.id,
          message: "AI notes generation queued.",
          ...(state ?? {}),
        },
        { status: 202 },
      );
    }

    const { error, recordingStatus } = describeUnavailableAiGenerationSource(
      meeting.recordings.map((recording) => recording.status),
    );
    const cleanedLegacyState = await failLegacyWorkerPending(meeting.id, error);

    if (cleanedLegacyState > 0) {
      revalidatePath("/");
      revalidatePath("/notes");
      revalidatePath("/todos");
      revalidatePath(`/m/${meeting.slug}`);
      revalidatePath(`/m/${meeting.slug}/notes`);
    }

    const state = await readMeetingAiState(id, auth);

    return NextResponse.json(
      {
        code: "AI_SOURCE_NOT_READY",
        error,
        recordingStatus,
        ...(state ?? {}),
      },
      { status: 409 },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI processing failed";
    const state = await readMeetingAiState(id, auth);
    revalidatePath("/notes");
    return NextResponse.json({ error: message, ...(state ?? {}) }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: ProcessRouteContext) {
  const auth = await authorize();

  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  let notesTemplate: string | undefined;

  try {
    notesTemplate = await readRequestedTemplate(request);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid notes template.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (!notesTemplate) {
    return NextResponse.json({ error: "Notes template is required." }, { status: 400 });
  }

  const meeting = await prisma.meeting.findFirst({
    select: { id: true, notesTemplate: true, slug: true },
    where: meetingWhereForMutation(auth, id),
  });

  if (!meeting) {
    return forbiddenOrNotFound(id);
  }

  try {
    notesTemplate = await prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${meeting.id}))::text`;
      const lockedMeeting = await transaction.meeting.findUniqueOrThrow({
        select: { organizerId: true },
        where: { id: meeting.id },
      });

      await transaction.$queryRaw`
        SELECT "id"
        FROM "CustomNotesTemplate"
        WHERE "id" = ${notesTemplate}
          AND "ownerId" = ${lockedMeeting.organizerId}
        FOR SHARE
      `;
      const template = await resolveNotesTemplateForGeneration(
        notesTemplate,
        lockedMeeting.organizerId,
        transaction,
      );

      await transaction.meeting.update({
        data: { notesTemplate: template.key },
        where: { id: meeting.id },
      });
      return template.key;
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid notes template.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  revalidatePath(`/m/${meeting.slug}`);
  revalidatePath("/notes");

  const state = await readMeetingAiState(id, auth);

  return NextResponse.json(state);
}
