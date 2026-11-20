import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringArrayInput,
} from "@/lib/messaging/http";
import {
  addChannelMembers,
  listMessagingRoomMembers,
} from "@/lib/messaging/service";
import { rejectMeetingMessagingRoomMemberMutation } from "@/lib/messaging/meeting-room";

export const runtime = "nodejs";

interface RoomRouteContext {
  params: Promise<{ roomId: string }>;
}

export async function GET(_request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const result = await listMessagingRoomMembers(user, roomId);
    return messagingJson({ data: result, ok: true });
  });
}

export async function POST(request: Request, context: RoomRouteContext) {
  return handleMessagingApi(async (user) => {
    const { roomId } = await context.params;
    const body = objectInput(await readMessagingJson(request));
    const userIds = stringArrayInput(body, "userIds", { max: 200, maxItems: 20 });
    await rejectMeetingMessagingRoomMemberMutation(user, roomId);
    const result = await addChannelMembers(user, roomId, userIds);
    return messagingJson({ data: result, ok: true });
  }, { write: true });
}
