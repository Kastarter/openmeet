import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import { saveMessagingRoomNotification } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function PATCH(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const result = await saveMessagingRoomNotification(
      user,
      roomId,
      stringInput(body, "level", { max: 20 }),
    );
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
