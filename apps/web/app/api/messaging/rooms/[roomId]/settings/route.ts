import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringInput,
} from "@/lib/messaging/http";
import {
  leaveMessagingRoom,
  updateMessagingRoomSettings,
} from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function PATCH(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const room = await updateMessagingRoomSettings(user, roomId, {
      description: stringInput(body, "description", {
        allowEmpty: true,
        max: 1_000,
        optional: true,
      }),
      name: stringInput(body, "name", { max: 80, optional: true }),
      topic: stringInput(body, "topic", {
        allowEmpty: true,
        max: 250,
        optional: true,
      }),
    });
    return messagingJson({ data: { room }, ok: true });
  }, { write: true });
}

export async function DELETE(_request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const result = await leaveMessagingRoom(user, roomId);
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
