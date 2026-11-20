import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  normalizedMeetingId,
  normalizedRecordId,
  resolveWebinarAccess,
  serializeWebinarQuestion,
  webinarError,
  webinarJson,
} from "../../../access";

export const runtime = "nodejs";

type WebinarQuestionRouteContext = {
  params: Promise<{ id: string; questionId: string }>;
};

/**
 * Marking a question answered and deleting it are moderation actions. Only the
 * organizer or a co-host may perform them; attendees get 403 even though they can
 * read and vote on the same question.
 */
async function requireHost(context: WebinarQuestionRouteContext) {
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

  if (!access.isHost) {
    return {
      response: webinarError(
        "Only the webinar host can moderate questions.",
        403,
      ),
    } as const;
  }

  return { access, questionId, user } as const;
}

export async function PATCH(
  request: Request,
  context: WebinarQuestionRouteContext,
) {
  const resolved = await requireHost(context);
  if ("response" in resolved) {
    return resolved.response;
  }

  const { access, questionId, user } = resolved;
  const body = (await request.json().catch(() => null)) as
    | { answered?: unknown }
    | null;

  if (typeof body?.answered !== "boolean") {
    return webinarError("answered must be a boolean.", 400);
  }

  // Scope the write by meetingId so a host cannot moderate another webinar's
  // question by pairing their own meeting id with a foreign question id.
  const updated = await prisma.webinarQuestion.updateMany({
    data: { answeredAt: body.answered ? new Date() : null },
    where: { id: questionId, meetingId: access.meeting.id },
  });

  if (updated.count === 0) {
    return webinarError("Question not found", 404);
  }

  const question = await prisma.webinarQuestion.findFirst({
    select: {
      answeredAt: true,
      authorName: true,
      authorUserId: true,
      content: true,
      createdAt: true,
      id: true,
      upvotes: true,
    },
    where: { id: questionId, meetingId: access.meeting.id },
  });

  if (!question) {
    return webinarError("Question not found", 404);
  }

  const vote = await prisma.webinarQuestionVote.findFirst({
    select: { questionId: true },
    where: { questionId, userId: user.id },
  });

  return webinarJson({
    question: serializeWebinarQuestion(
      question,
      new Set(vote ? [vote.questionId] : []),
      user.id,
    ),
  });
}

export async function DELETE(
  _request: Request,
  context: WebinarQuestionRouteContext,
) {
  const resolved = await requireHost(context);
  if ("response" in resolved) {
    return resolved.response;
  }

  const { access, questionId } = resolved;
  const deleted = await prisma.webinarQuestion.deleteMany({
    where: { id: questionId, meetingId: access.meeting.id },
  });

  if (deleted.count === 0) {
    return webinarError("Question not found", 404);
  }

  return webinarJson({ deleted: true });
}
