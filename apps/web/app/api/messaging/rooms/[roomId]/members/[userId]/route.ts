import { handleMessagingApi, messagingJson } from "@/lib/messaging/http";
import { rejectMeetingMessagingRoomMemberMutation } from "@/lib/messaging/meeting-room";
import { removeGroupMember } from "@/lib/messaging/service";

export const runtime = "nodejs";

interface RoomMemberRouteContext {
  params: Promise<{ roomId: string; userId: string }>;
}

export async function DELETE(_request: Request, context: RoomMemberRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId, userId } = await context.params;
    await rejectMeetingMessagingRoomMemberMutation(user, roomId);
    const result = await removeGroupMember(user, roomId, userId);
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
