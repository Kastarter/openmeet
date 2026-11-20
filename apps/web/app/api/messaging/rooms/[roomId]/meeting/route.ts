import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { getMeetingInfoForRoom } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function GET(_request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const meeting = await getMeetingInfoForRoom(user, roomId);
    return messagingJson({ data: { meeting }, ok: true });
  });
}
