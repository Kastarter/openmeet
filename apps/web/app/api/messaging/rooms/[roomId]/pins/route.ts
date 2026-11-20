import {
  handleMessagingApi,
  integerQuery,
  messagingJson,
} from "@/lib/messaging/http";
import { listMessagingPinnedMessages } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomPinsRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function GET(request: Request, context: RoomPinsRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const url = new URL(request.url);
    const count = integerQuery(url.searchParams.get("count"), 100, 1, 100);
    const offset = integerQuery(url.searchParams.get("offset"), 0, 0, 10_000);
    const page = await listMessagingPinnedMessages(user, roomId, { count, offset });
    return messagingJson({ data: page, ok: true });
  });
}
