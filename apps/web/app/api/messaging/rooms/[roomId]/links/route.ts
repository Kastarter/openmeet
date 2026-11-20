import {
  handleMessagingApi,
  integerQuery,
  messagingJson,
} from "@/lib/messaging/http";
import { listSharedLinks } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function GET(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const url = new URL(request.url);
    const limit = integerQuery(url.searchParams.get("limit"), 50, 1, 100);
    const offset = integerQuery(url.searchParams.get("offset"), 0, 0, 10_000);
    const links = await listSharedLinks(user, roomId, { limit, offset });
    return messagingJson({ data: { links }, ok: true });
  });
}
