import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { createMcpHandler } from "mcp-handler";
import { loadAgentPrincipal } from "@/lib/agent-gateway/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import { currentMcpAuth, withAgentMcpAuth } from "@/lib/agent-gateway/mcp-http";
import {
  AGENT_TOOL_DEFINITIONS,
  AGENT_TOOL_NAMES,
  executeAgentTool,
  MCP_SERVER_INSTRUCTIONS,
} from "@/lib/agent-gateway/tools";

export const runtime = "nodejs";
export const maxDuration = 60;

const mcpHandler = createMcpHandler(
  (server) => {
    // A server is built per request inside the verified token's context, so
    // tools/list shows only the tools this grant can call. A client that was
    // allowed read scopes never sees write tools it would fail on.
    const granted = new Set(currentMcpAuth()?.scopes ?? []);
    for (const name of AGENT_TOOL_NAMES) {
      const definition = AGENT_TOOL_DEFINITIONS[name];
      if (!granted.has(definition.scope)) continue;
      server.registerTool(
        name,
        {
          annotations: {
            destructiveHint: definition.write,
            idempotentHint: definition.write,
            openWorldHint:
              name === "book_meeting" ||
              definition.scope === "calendar:write" ||
              definition.scope === "messages:write",
            readOnlyHint: !definition.write,
          },
          description: definition.description,
          inputSchema: definition.inputSchema,
          title: definition.title,
        },
        async (input: unknown, extra: { authInfo?: AuthInfo }) => {
          try {
            if (!extra.authInfo) {
              throw new AgentGatewayError(
                "A delegated OAuth token is required.",
                401,
                "invalid_token",
              );
            }
            const principal = await loadAgentPrincipal(extra.authInfo);
            const result = await executeAgentTool({
              input,
              principal,
              tool: name,
              transport: "mcp",
            });
            return {
              content: [{ text: JSON.stringify(result), type: "text" as const }],
              structuredContent: result as Record<string, unknown>,
            };
          } catch (error) {
            const gatewayError =
              error instanceof AgentGatewayError
                ? error
                : new AgentGatewayError(
                    "The agent tool could not complete the request.",
                    500,
                    "internal_error",
                  );
            return {
              content: [
                {
                  text: JSON.stringify({
                    error: gatewayError.code,
                    message: gatewayError.message,
                  }),
                  type: "text" as const,
                },
              ],
              isError: true,
            };
          }
        },
      );
    }
  },
  {
    capabilities: { logging: {} },
    instructions: MCP_SERVER_INSTRUCTIONS,
    serverInfo: { name: "openmeet", version: "1.1.0" },
  },
  {
    basePath: "/api",
    disableSse: true,
    maxDuration,
    verboseLogs: false,
  },
);

const handler = withAgentMcpAuth(mcpHandler);

export { handler as DELETE, handler as GET, handler as OPTIONS, handler as POST };
