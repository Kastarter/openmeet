import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { parseMeetingFeedbackSubmission } from "@/lib/meeting-feedback";
import { participantMeetingByIdWhere } from "@/lib/meeting-access";
import { prisma } from "@/lib/prisma";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RateLimitExceededError,
  RATE_LIMIT_MESSAGES,
  RATE_LIMIT_POLICIES,
} from "@/lib/rate-limit";

export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

type MeetingFeedbackRouteContext = {
  params: Promise<{ id: string }>;
};

function jsonError(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json(
    { error },
    { headers: { ...NO_STORE_HEADERS, ...headers }, status },
  );
}

function jsonDiagnostics(value: unknown) {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export async function POST(
  request: Request,
  { params }: MeetingFeedbackRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Unauthorized", 401);
  }

  const { id: rawMeetingId } = await params;
  const meetingId = rawMeetingId.trim();
  if (!meetingId || meetingId.length > 200) {
    return jsonError("Meeting not found", 404);
  }

  const meeting = await prisma.meeting.findFirst({
    select: { id: true, slug: true },
    where: participantMeetingByIdWhere(user, meetingId),
  });
  if (!meeting) {
    return jsonError("Meeting not found", 404);
  }

  try {
    await enforceRateLimit({
      ...RATE_LIMIT_POLICIES.meetingFeedback,
      headers: request.headers,
      userId: user.id,
    });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return jsonError(
        RATE_LIMIT_MESSAGES.meetingFeedback,
        429,
        rateLimitResponseHeaders(error.result),
      );
    }
    throw error;
  }

  let input;
  try {
    input = parseMeetingFeedbackSubmission(await request.json(), meeting.id);
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Feedback could not be read.",
      400,
    );
  }

  const feedback = await prisma.meetingFeedback.upsert({
    create: {
      comment: input.comment,
      diagnostics: input.diagnostics
        ? jsonDiagnostics(input.diagnostics)
        : Prisma.DbNull,
      meetingId: meeting.id,
      rating: input.rating,
      supportRequested: input.supportRequested,
      userId: user.id,
    },
    select: {
      createdAt: true,
      id: true,
      supportRequested: true,
    },
    update: {
      comment: input.comment,
      diagnostics: input.diagnostics
        ? jsonDiagnostics(input.diagnostics)
        : Prisma.DbNull,
      rating: input.rating,
      supportRequested: input.supportRequested,
    },
    where: {
      meetingId_userId: {
        meetingId: meeting.id,
        userId: user.id,
      },
    },
  });

  revalidatePath("/admin");
  revalidatePath(`/m/${meeting.slug}/notes`);

  return NextResponse.json(
    {
      feedback: {
        createdAt: feedback.createdAt.toISOString(),
        id: feedback.id,
        supportRequested: feedback.supportRequested,
      },
    },
    { headers: NO_STORE_HEADERS },
  );
}
