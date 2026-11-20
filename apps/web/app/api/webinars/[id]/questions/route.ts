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
  normalizeWebinarQuestionContent,
  resolveWebinarAccess,
  serializeWebinarQuestion,
  WEBINAR_QUESTION_MAX_LENGTH,
  WEBINAR_QUESTION_PAGE_SIZE,
  WEBINAR_RATE_LIMIT_MESSAGES,
  WEBINAR_RATE_LIMIT_POLICIES,
  webinarError,
  webinarJson,
} from "../../access";

export const runtime = "nodejs";

type WebinarQuestionsRouteContext = {
  params: Promise<{ id: string }>;
};

async function loadQuestions(meetingId: string, viewerUserId: string) {
  const questions = await prisma.webinarQuestion.findMany({
    orderBy: [{ upvotes: "desc" }, { createdAt: "asc" }],
    select: {
      answeredAt: true,
      authorName: true,
      authorUserId: true,
      content: true,
      createdAt: true,
      id: true,
      upvotes: true,
    },
    take: WEBINAR_QUESTION_PAGE_SIZE,
    where: { meetingId },
  });

  const votes = questions.length
    ? await prisma.webinarQuestionVote.findMany({
        select: { questionId: true },
        where: {
          questionId: { in: questions.map((question) => question.id) },
          userId: viewerUserId,
        },
      })
    : [];
  const votedQuestionIds = new Set(votes.map((vote) => vote.questionId));

  return questions.map((question) =>
    serializeWebinarQuestion(question, votedQuestionIds, viewerUserId),
  );
}

export async function GET(
  _request: Request,
  { params }: WebinarQuestionsRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return webinarError("Unauthorized", 401);
  }

  const meetingId = normalizedMeetingId((await params).id);
  if (!meetingId) {
    return webinarError("Webinar not found", 404);
  }

  const access = await resolveWebinarAccess(meetingId, user);
  if (!access) {
    return webinarError("Webinar not found", 404);
  }

  return webinarJson({
    canModerate: access.isHost,
    questions: await loadQuestions(access.meeting.id, user.id),
  });
}

export async function POST(
  request: Request,
  { params }: WebinarQuestionsRouteContext,
) {
  const user = await getCurrentUser();
  if (!user) {
    return webinarError("Unauthorized", 401);
  }

  const meetingId = normalizedMeetingId((await params).id);
  if (!meetingId) {
    return webinarError("Webinar not found", 404);
  }

  const access = await resolveWebinarAccess(meetingId, user);
  if (!access) {
    return webinarError("Webinar not found", 404);
  }

  if (isWebinarClosed(access)) {
    return webinarError("This webinar is no longer accepting questions.", 409);
  }

  const body = (await request.json().catch(() => null)) as
    | { content?: unknown }
    | null;
  const content = normalizeWebinarQuestionContent(body?.content);

  if (!content) {
    return webinarError(
      `Enter a question of up to ${WEBINAR_QUESTION_MAX_LENGTH} characters.`,
      400,
    );
  }

  try {
    await enforceRateLimit({
      ...WEBINAR_RATE_LIMIT_POLICIES.questions,
      userId: user.id,
    });
  } catch (error) {
    if (error instanceof RateLimitExceededError) {
      return webinarError(
        WEBINAR_RATE_LIMIT_MESSAGES.questions,
        429,
        rateLimitResponseHeaders(error.result),
      );
    }

    throw error;
  }

  const question = await prisma.webinarQuestion.create({
    // The display name is server-derived so an attendee cannot impersonate a host.
    data: {
      authorName: user.name,
      authorUserId: user.id,
      content,
      meetingId: access.meeting.id,
    },
    select: {
      answeredAt: true,
      authorName: true,
      authorUserId: true,
      content: true,
      createdAt: true,
      id: true,
      upvotes: true,
    },
  });

  return webinarJson(
    { question: serializeWebinarQuestion(question, new Set<string>(), user.id) },
    201,
  );
}
