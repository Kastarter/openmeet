import { messagingJson } from "@/lib/messaging/http";
import { createChat, getAccess, handleMindwire, handleViewer, listChats } from "@/lib/mindwire/service";

export async function GET(request: Request) {
  return handleViewer(request, async (userId) => {
    const access = await getAccess(userId);
    return messagingJson({ ok: true, data: { chats: access ? await listChats(access) : [] } });
  });
}

export async function POST(request: Request) {
  return handleMindwire(request, async (access) =>
    messagingJson({ ok: true, data: { chat: await createChat(access, request) } }, { status: 201 }),
  );
}
