import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { MessagingError } from "@/lib/messaging/errors";
import {
  handleMessagingApi,
  integerQuery,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import {
  listScopedMeetingRoomMessages,
  sendScopedMeetingRoomMessage,
} from "@/lib/messaging/meeting-room";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * In-meeting chat for meeting-scoped sessions (link guests, emailed-invite
 * sessions), which may not use the general messaging API. Only the session's
 * own meeting, only while connected to its call; everyone else uses
 * /api/messaging/rooms/[roomId]/messages.
 */
const scopedDependencies = {
  enforceRateLimit,
  getCurrentUser,
  async requireFullMessagingSession(user: CurrentUser) {
    if (user.sessionScope !== "invite") {
      throw new MessagingError("Use the messaging API for this account.", 403, "meeting_scope_required");
    }
    return user;
  },
};

function meetingIdFrom(raw: string) {
  const id = raw.trim();
  if (!id || id.length > 200) throw new MessagingError("Meeting not found.", 404, "not_found");
  return id;
}

export async function GET(request: Request, context: RouteContext) {
  return handleMessagingApi(
    async (user) => {
      const meetingId = meetingIdFrom((await context.params).id);
      const count = integerQuery(new URL(request.url).searchParams.get("count"), 50, 1, 100);
      const page = await listScopedMeetingRoomMessages(user, meetingId, count);
      return messagingJson({ data: page, ok: true });
    },
    {},
    scopedDependencies as never,
  );
}

export async function POST(request: Request, context: RouteContext) {
  return handleMessagingApi(
    async (user) => {
      const meetingId = meetingIdFrom((await context.params).id);
      const body = objectInput(await readMessagingJson(request));
      const text = stringInput(body, "text", { max: 5_000 });
      if (!text.trim()) {
        throw new MessagingError("Message text is required.", 400, "invalid_arguments");
      }
      const message = await sendScopedMeetingRoomMessage(user, meetingId, text);
      return messagingJson({ data: { message }, ok: true }, { status: 201 });
    },
    { write: true },
    scopedDependencies as never,
  );
}
