import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import {
  deleteMessagingMessage,
  editMessagingMessage,
} from "@/lib/messaging/service";

export const runtime = "nodejs";

interface MessageRouteContext {
  params: Promise<{ messageId: string; roomId: string }>;
}

export async function PATCH(request: Request, context: MessageRouteContext) {
  return handleMessagingApi(async (user) => {
    const { messageId, roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const text = stringInput(body, "text", { max: 5_000 });
    const message = await editMessagingMessage(user, roomId, messageId, text);
    return messagingJson({ data: { message }, ok: true });
  }, { write: true });
}

export async function DELETE(_request: Request, context: MessageRouteContext) {
  return handleMessagingApi(async (user) => {
    const { messageId, roomId } = await context.params;
    const deleted = await deleteMessagingMessage(user, roomId, messageId);
    return messagingJson({ data: deleted, ok: true });
  }, { write: true });
}
