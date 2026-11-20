import { MessagingError } from "@/lib/messaging/errors";
import {
  booleanInput,
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
} from "@/lib/messaging/http";
import { setMessagingConversationListMembership } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface ConversationListRoomRouteContext {
  params: Promise<{ listId: string; roomId: string }>;
}

export async function PUT(request: Request, context: ConversationListRoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { listId, roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const entries = Object.entries(body);
    if (entries.length !== 1 || entries[0]?.[0] !== "included") {
      throw new MessagingError(
        "Conversation list updates must include an included boolean.",
        400,
        "invalid_arguments",
      );
    }
    const result = await setMessagingConversationListMembership(
      user,
      listId,
      roomId,
      booleanInput(body, "included"),
    );
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
