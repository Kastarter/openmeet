import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { joinPublicChannel } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface ChannelRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function POST(_request: Request, context: ChannelRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const room = await joinPublicChannel(user, roomId);
    return messagingJson({ data: { room }, ok: true });
  }, { write: true });
}
