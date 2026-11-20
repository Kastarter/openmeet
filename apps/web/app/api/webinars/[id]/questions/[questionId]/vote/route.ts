import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  enforceRateLimit,
  rateLimitResponseHeaders,
  RateLimitExceededError,
} from "@/lib/rate-limit";
import {
  isWebinarClosed,
  normalizedMeetingId,
  normalizedRecordId,
  resolveWebinarAccess,
  WEBINAR_RATE_LIMIT_MESSAGES,
  WEBINAR_RATE_LIMIT_POLICIES,
  webinarError,
  webinarJson,
} from "../../../../access";

export const runtime = "nodejs";

type WebinarQuestionVoteRouteContext = {
  params: Promise<{ id: string; questionId: string }>;
};

async function resolveVoteTarget(context: WebinarQuestionVoteRouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return { response: webinarError("Unauthorized", 401) } as const;
  }

  const { id, questionId: rawQuestionId } = await context.params;
  const meetingId = normalizedMeetingId(id);
  const questionId = normalizedRecordId(rawQuestionId);

  if (!meetingId || !questionId) {
    return { response: webinarError("Question not found", 404) } as const;
  }

  const access = await resolveWebinarAccess(meetingId, user);
  if (!access) {
    return { response: webinarError("Webinar not found", 404) } as const;
  }

  try {
    await enforceRateLimit({
      ...WEBINAR_RATE_LIMIT_POLICIES.votes,
      userId: user.id,
    });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return {
        response: webinarError(
          WEBINAR_RATE_LIMIT_MESSAGES.votes,
          429,
          rateLimitResponseHeaders(error.result),
        ),
      } as const;
    }

    throw error;
  }

  return { access, questionId, user } as const;
}

export async function POST(
  _request: Request,
  context: WebinarQuestionVoteRouteContext,
) {
  const resolved = await resolveVoteTarget(context);
  if ("response" in resolved) {
    return resolved.response;
  }

  const { access, questionId, user } = resolved;

  if (isWebinarClosed(access)) {
    return webinarError("This webinar is no longer accepting votes.", 409);
  }

  // The vote row and the denormalized `upvotes` counter must move together, so
  // both live in one transaction. `skipDuplicates` makes a repeated vote a no-op
  // instead of a unique-constraint error, and the counter only moves when a row
  // was genuinely inserted.
  const result = await prisma.$transaction(async (transaction) => {
    const question = await transaction.webinarQuestion.findFirst({
      select: { id: true, upvotes: true },
      where: { id: questionId, meetingId: access.meeting.id },
    });

    if (!question) {
      return null;
    }

    const created = await transaction.webinarQuestionVote.createMany({
      data: [{ questionId: question.id, userId: user.id }],
      skipDuplicates: true,
    });

    if (created.count === 0) {
      return { upvotes: question.upvotes };
    }

    const updated = await transaction.webinarQuestion.update({
      data: { upvotes: { increment: 1 } },
      select: { upvotes: true },
      where: { id: question.id },
    });

    return { upvotes: updated.upvotes };
  });

  if (!result) {
    return webinarError("Question not found", 404);
  }

  return webinarJson({ upvotes: result.upvotes, voted: true });
}

export async function DELETE(
  _request: Request,
  context: WebinarQuestionVoteRouteContext,
) {
  const resolved = await resolveVoteTarget(context);
  if ("response" in resolved) {
    return resolved.response;
  }

  const { access, questionId, user } = resolved;

  const result = await prisma.$transaction(async (transaction) => {
    const question = await transaction.webinarQuestion.findFirst({
      select: { id: true, upvotes: true },
      where: { id: questionId, meetingId: access.meeting.id },
    });

    if (!question) {
      return null;
    }

    const deleted = await transaction.webinarQuestionVote.deleteMany({
      where: { questionId: question.id, userId: user.id },
    });

    if (deleted.count === 0) {
      return { upvotes: question.upvotes };
    }

    const updated = await transaction.webinarQuestion.update({
      // Guard against ever driving the counter below zero if a vote row was
      // removed out of band.
      data: { upvotes: { decrement: Math.min(deleted.count, question.upvotes) } },
      select: { upvotes: true },
      where: { id: question.id },
    });

    return { upvotes: updated.upvotes };
  });

  if (!result) {
    return webinarError("Question not found", 404);
  }

  return webinarJson({ upvotes: result.upvotes, voted: false });
}
