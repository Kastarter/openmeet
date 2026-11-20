import {
  handleMessagingApi,
  messagingJson,
  objectInput,
  readMessagingJson,
  stringArrayInput,
  stringInput,
} from "@/lib/messaging/http";
import {
  createMessagingChannel,
  listMessagingRooms,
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
    const room = await createMessagingChannel(user, name, memberUserIds);
    return messagingJson({ data: { room }, ok: true }, { status: 201 });
  }, { write: true });
}
