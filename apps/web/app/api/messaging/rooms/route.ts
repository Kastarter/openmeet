import {
  booleanInput,
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringArrayInput,
  stringInput,
} from "@/lib/messaging/http";
import {
  createGroupConversation,
  createMessagingChannel,
  listMessagingRooms,
  updateMessagingRoomSettings,
} from "@/lib/messaging/service";

export const runtime = "nodejs";

function optionalMemberUserIds(body: Record<string, unknown>) {
  if (body.memberUserIds === undefined) return [];
  if (Array.isArray(body.memberUserIds) && body.memberUserIds.length === 0) return [];
  return stringArrayInput(body, "memberUserIds", { max: 200, maxItems: 20 });
}

export async function GET() {
  return handleMessagingApi(async (user) =>
    messagingJson({ data: await listMessagingRooms(user), ok: true }),
  );
}

export async function POST(request: Request) {
  return handleMessagingApi(async (user) => {
    const body = objectInput(await readMessagingJson(request));
    const name = stringInput(body, "name", { max: 80 });
    const memberUserIds = optionalMemberUserIds(body);
    const isPrivate = body.private === undefined ? false : booleanInput(body, "private");
    const description =
      stringInput(body, "description", { allowEmpty: true, max: 1_000, optional: true })?.trim() ?? "";
    // A private channel is a Rocket.Chat private group; people can be added later.
    const created = isPrivate
      ? await createGroupConversation(user, { memberUserIds, name })
      : await createMessagingChannel(user, name, memberUserIds);
    if (description) await updateMessagingRoomSettings(user, created.id, { description });
    const room = description ? { ...created, description } : created;
    return messagingJson({ data: { room }, ok: true }, { status: 201 });
  }, { write: true });
}
