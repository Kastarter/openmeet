import "server-only";

import {
  AGENT_TOOL_DEFINITIONS,
  AGENT_TOOL_NAMES,
} from "@/lib/agent-gateway/tools";

export function getAgentOpenApiDocument(issuer: string) {
  const paths = Object.fromEntries(
    AGENT_TOOL_NAMES.map((name) => {
      const definition = AGENT_TOOL_DEFINITIONS[name];
      return [
        `/api/agent/v1/${name}`,
        {
          post: {
            description: definition.description,
            operationId: name,
            requestBody: {
              content: {
                "application/json": {
                  schema: definition.inputSchema.toJSONSchema({
                    target: "draft-2020-12",
                  }),
                },
              },
              required: true,
            },
            responses: {
              "200": {
                content: {
                  "application/json": {
                    schema: {
                      additionalProperties: false,
                      properties: {
                        data: { type: "object" },
                        ok: { const: true },
                        tool: { const: name },
                      },
                      required: ["data", "ok", "tool"],
                      type: "object",
                    },
                  },
                },
                description: "Permissioned tool result.",
              },
              "400": { description: "Invalid tool arguments or confirmation." },
              "401": { description: "Missing, expired, or revoked access token." },
              "403": { description: "Insufficient delegated scope or source access." },
              "404": { description: "Tool or delegated resource not found." },
              "409": { description: "Ambiguous, conflicting, or unsafe replay." },
              "429": { description: "Per-agent quota exceeded." },
            },
            security: [{ bearerAuth: [] }],
            summary: definition.title,
            tags: [definition.write ? "writes" : "reads"],
          },
        },
      ];
    }),
  );

  return {
    components: {
      securitySchemes: {
        bearerAuth: {
          bearerFormat: "Opaque OAuth 2.1 access token",
          scheme: "bearer",
          type: "http",
        },
      },
    },
    info: {
      description:
        "Versioned REST parity for the same delegated, audited tools exposed over MCP.",
      title: "OpenMeet Agent Gateway",
      version: "1.0.0",
    },
    openapi: "3.1.0",
    paths,
    servers: [{ url: issuer }],
  };
}
