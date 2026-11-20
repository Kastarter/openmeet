import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { clearConversationHistory } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function POST(_request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const result = await clearConversationHistory(user, roomId);
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
