import { messagingJson } from "@/lib/messaging/http";
import { checkAgent } from "@/lib/mindwire/config";
import { getAccess, handleViewer } from "@/lib/mindwire/service";

export async function GET(request: Request) {
  return handleViewer(request, async (userId) => {
    const access = await getAccess(userId);
    if (!access) return messagingJson({ ok: true, data: { agents: [], cwd: null } });
    const { computer } = access;
    const agents = await Promise.all(computer.agents.map((id) => checkAgent(computer, id, request.signal)));
    return messagingJson({
      ok: true,
      data: { agents, cwd: computer.cwd, host: new URL(computer.url).host, project: access.scope.project },
    });
  });
}
