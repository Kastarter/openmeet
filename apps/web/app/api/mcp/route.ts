import { InvalidTokenError } from "@modelcontextprotocol/sdk/server/auth/errors.js";
import type { AuthInfo } from "@modelcontextprotocol/sdk/server/auth/types.js";
import { createMcpHandler, withMcpAuth } from "mcp-handler";
import {
  loadAgentPrincipal,
  verifyAgentAccessToken,
} from "@/lib/agent-gateway/auth";
import { AgentGatewayError } from "@/lib/agent-gateway/errors";
import {
  AGENT_TOOL_DEFINITIONS,
  AGENT_TOOL_NAMES,
  executeAgentTool,
} from "@/lib/agent-gateway/tools";

export const runtime = "nodejs";
export const maxDuration = 60;

const mcpHandler = createMcpHandler(
  (server) => {
    for (const name of AGENT_TOOL_NAMES) {
      const definition = AGENT_TOOL_DEFINITIONS[name];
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
    serverInfo: { name: "openmeet-agent-gateway", version: "1.0.0" },
  },
  {
    basePath: "/api",
    disableSse: true,
    maxDuration,
    verboseLogs: false,
  },
);

const handler = withMcpAuth(
  mcpHandler,
  async (request, bearerToken) => {
    try {
      return await verifyAgentAccessToken(request, bearerToken);
    } catch (error) {
      if (!(error instanceof AgentGatewayError)) {
        console.error("MCP access-token verification failed", error);
      }
      throw new InvalidTokenError(
        error instanceof AgentGatewayError
          ? error.message
          : "The access token could not be verified.",
      );
    }
  },
  { required: true },
);

export { handler as DELETE, handler as GET, handler as POST };
