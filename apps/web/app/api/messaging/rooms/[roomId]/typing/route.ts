import {
  booleanInput,
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
} from "@/lib/messaging/http";
import { setMessagingTyping } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function POST(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(
    async (user) => {
      const { roomId } = await context.params;
      const body = objectInput(await readMessagingJson(request));
      const typing = booleanInput(body, "typing");
      const data = await setMessagingTyping(user, roomId, typing);
      return messagingJson({ data, ok: true });
    },
    {
      rateLimit: { limit: 30, scope: "messaging-typing", windowMs: 60_000 },
      write: true,
    },
  );
}
