---
title: Tools reference
description: Every tool in OpenMeet's REST API and MCP server, with its scope and arguments, generated from the OpenAPI document.
order: 12
group: Reference
---

The same tools are available over REST (`POST /api/agent/v1/<tool>`) and [MCP](/docs/agents/mcp/). Each needs one scope, and each rechecks what the person behind the token may see. This page is generated from the server's OpenAPI document (`/api/agent/v1/openapi.json`), which has the full JSON Schema for every tool.

Tools other than the agent conversation tools act **as a person**: the person who approved an AI client, or the creator of an external agent that holds optional read scopes.

## Responses

A successful call returns `{"ok": true, "tool": "<tool>", "data": {...}}`. Errors are listed in the [Agent API](/docs/agents/api/#errors).

Times are ISO 8601 instants with an explicit offset or `Z`, for example `2026-12-01T09:00:00Z`.

## Writes: dry run, then confirm

Write tools that act as a person never act on the first call. The two agent conversation writes, `post_agent_message` and `edit_agent_message`, are the exception: they act at once, as the agent. Every other write takes four extra fields:

| Field | Type | Notes |
| --- | --- | --- |
| `dryRun` | boolean | Default `true`, or `false` when `confirm` is `true` |
| `confirm` | boolean | Default `false` |
| `confirmationToken` | string | From the dry run |
| `idempotencyKey` | string | 8 to 200 visible ASCII characters, unique per write |

1. Call the tool with your arguments. It returns a preview, a confirmation token and a `nextStep` hint, and changes nothing:

   ```json
   { "dryRun": true, "requiresConfirmation": true, "preview": { "name": "launch-review" }, "confirmationToken": "om_confirm_...", "confirmationExpiresAt": "2026-12-01T09:10:00.000Z", "nextStep": "Nothing has changed yet. Show this preview to the person. ..." }
   ```

2. Show the preview to the person. If they agree, call the tool again with the **same arguments** plus `confirm: true`, the `confirmationToken` and a new `idempotencyKey` (`dryRun: false` is implied; an explicit `dryRun: true` still previews):

   ```json
   { "dryRun": false, "idempotentReplay": false, "result": { } }
   ```

A confirmation token works once, for 10 minutes, and only with the arguments it was issued for. Repeating a call with the same idempotency key returns the first result with `"idempotentReplay": true` instead of acting twice.

<!-- tool-reference -->
