import { proxyMindwire } from "@/lib/mindwire/proxy";
import { findChat, handleMindwire, recordTurn } from "@/lib/mindwire/service";

async function handler(request: Request, { params }: { params: Promise<{ chatId: string; path: string[] }> }) {
  return handleMindwire(request, async (access) => {
    const { chatId, path } = await params;
    const chat = await findChat(access, chatId);
    return proxyMindwire(request, path, access.computer, chat, (message) => recordTurn(access, chat, message));
  });
}

export { handler as GET, handler as POST, handler as PUT };
