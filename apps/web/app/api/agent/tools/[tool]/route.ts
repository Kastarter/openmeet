import { agentCorsOptions } from "@/lib/agent-gateway/http";
import { handleAgentRestTool } from "@/lib/agent-gateway/rest";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ tool: string }> },
) {
  const { tool } = await params;
  return handleAgentRestTool(request, tool);
}

export const OPTIONS = agentCorsOptions;
