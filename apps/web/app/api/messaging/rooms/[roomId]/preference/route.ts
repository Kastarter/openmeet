import { MessagingError } from "@/lib/messaging/errors";
import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
} from "@/lib/messaging/http";
import { setMessagingRoomPriority } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

const PRIORITY_KEYS = new Set(["favorited", "markedUnread", "pinned"]);

export async function PATCH(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const entries = Object.entries(body);

    if (
      entries.length === 0 ||
      entries.some(([key, value]) => !PRIORITY_KEYS.has(key) || typeof value !== "boolean")
    ) {
      throw new MessagingError(
        "Room priority updates must include one or more supported boolean values.",
        400,
        "invalid_arguments",
      );
    }

    const result = await setMessagingRoomPriority(user, roomId, {
      ...(typeof body.favorited === "boolean" ? { favorited: body.favorited } : {}),
      ...(typeof body.markedUnread === "boolean"
        ? { markedUnread: body.markedUnread }
        : {}),
      ...(typeof body.pinned === "boolean" ? { pinned: body.pinned } : {}),
    });
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
