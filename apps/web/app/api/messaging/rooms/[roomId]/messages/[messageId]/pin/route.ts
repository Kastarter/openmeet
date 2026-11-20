import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { setMessagingPinned } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface MessagePinRouteContext {
  params: Promise<{ messageId: string; roomId: string }>;
}

export async function POST(_request: Request, context: MessagePinRouteContext) {
  return handleMessagingApi(async (user) => {
    const { messageId, roomId } = await context.params;
    const message = await setMessagingPinned(user, roomId, messageId, true);
    return messagingJson({ data: { message }, ok: true });
  }, { write: true });
}

export async function DELETE(_request: Request, context: MessagePinRouteContext) {
  return handleMessagingApi(async (user) => {
    const { messageId, roomId } = await context.params;
    const message = await setMessagingPinned(user, roomId, messageId, false);
    return messagingJson({ data: { message }, ok: true });
  }, { write: true });
}
