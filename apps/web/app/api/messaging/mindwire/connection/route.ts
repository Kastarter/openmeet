import { messagingJson } from "@/lib/messaging/http";
import { connect, disconnect, handleViewer } from "@/lib/mindwire/service";

export async function POST(request: Request) {
  return handleViewer(request, async (userId) => {
    await connect(userId, request);
    return messagingJson({ ok: true }, { status: 201 });
  });
}

export async function DELETE(request: Request) {
  return handleViewer(request, async (userId) => {
    await disconnect(userId, request);
    return messagingJson({ ok: true });
  });
}
