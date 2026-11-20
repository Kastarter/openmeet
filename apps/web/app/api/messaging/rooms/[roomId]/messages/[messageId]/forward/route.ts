import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import { forwardMessagingMessage } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface MessageForwardRouteContext {
  params: Promise<{ messageId: string; roomId: string }>;
}

export async function POST(request: Request, context: MessageForwardRouteContext) {
  return handleMessagingApi(async (user) => {
    const { messageId, roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const toRoomId = stringInput(body, "toRoomId", { max: 200 });
    const comment =
      typeof body.comment === "string" && !body.comment.trim()
        ? undefined
        : stringInput(body, "comment", { max: 1_000, optional: true });
    const result = await forwardMessagingMessage(
      user,
      roomId,
      messageId,
      toRoomId,
      comment,
    );
    return messagingJson({ data: result, ok: true }, { status: 201 });
  }, { write: true });
}
