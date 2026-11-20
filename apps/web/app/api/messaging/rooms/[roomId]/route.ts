import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { leaveMessagingRoom } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function DELETE(_request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const result = await leaveMessagingRoom(user, roomId);
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
