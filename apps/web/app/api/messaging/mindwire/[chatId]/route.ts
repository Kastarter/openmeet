import { messagingJson } from "@/lib/messaging/http";
import { handleMindwire, removeChat } from "@/lib/mindwire/service";

export async function DELETE(request: Request, { params }: { params: Promise<{ chatId: string }> }) {
  return handleMindwire(request, async (access) => {
    await removeChat(access, (await params).chatId);
    return messagingJson({ ok: true });
  });
}
