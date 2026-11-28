---
title: Scopes and approvals
description: What each scope allows, which scopes an external agent can hold, and when people are asked to approve access.
order: 13
group: Reference
---

Every token carries scopes. A tool runs only when the token holds its scope, and then only on what the person behind the token may see. Scopes are named resource first, such as `calendar:write`.

## All scopes

| Scope | Allows | Tools |
| --- | --- | --- |
| `availability:read` | Read redacted free and busy windows for colleagues | `get_availability` |
| `meetings:read` | List meetings where you are the organizer or an invitee | `list_meetings` |
| `notes:read` | Search notes and transcripts from meetings you can access | `search_meeting_notes`, `get_meeting_notes` |
| `action-items:read` | List action items assigned to you | `list_action_items` |
| `messages:read` | Search messages in channels and direct messages you have joined | `search_messages` |
| `people:read` | List colleagues in your organization | `list_org_directory` |
| `notifications:read` | List your own notifications | `list_notifications` |
| `meetings:write` | Book a calendar event and an optional OpenMeet room as you | `book_meeting` |
| `calendar:write` | Create, update, delete and answer calendar events as you | `create_calendar_event`, `update_calendar_event`, `delete_calendar_event`, `rsvp_calendar_event` |
| `action-items:write` | Create action items, and mark yours done or not done | `create_action_item`, `update_action_item` |
| `messages:write` | Post to joined channels, open direct messages with explicit consent, create channels, add colleagues to joined channels | `send_message`, `create_channel`, `add_channel_members` |
| `agent-conversations:read` | Read conversations a registered agent was added to | `list_agent_conversations`, `read_agent_conversation` |
| `agent-conversations:write` | Post as a registered agent, and edit its own messages | `post_agent_message`, `edit_agent_message` |
| `offline_access` | Get a refresh token, so an AI client stays connected past an hour | None |

Every write tool also needs a [dry run and a confirmation](/docs/agents/tools/#writes-dry-run-then-confirm).

## Scopes for AI clients

An AI client asks for scopes when it connects, and you approve them on the consent screen. Each permission there has a switch; switch off what you do not want and the client gets only the rest. If it asks for none, it gets the read scopes and `offline_access`. Write scopes are granted only when the client asks for them and you leave them on. The client sees only the tools its scopes allow.

A [personal access token](/docs/agents/connect-a-coding-agent/#personal-access-tokens) gets the scopes you tick when you create it.

The `agent-conversations:*` scopes work only for clients linked to an external agent. They are not advertised to MCP clients, and an authorization request that includes them has them dropped.

## Scopes for external agents

Every external agent holds `agent-conversations:read` and `agent-conversations:write`. Its creator can add these read scopes:

`people:read`, `availability:read`, `meetings:read`, `notes:read`, `action-items:read`, `messages:read`

> [!WARNING]
> These run **as the creator**. The agent can read what you can read, and anyone who can talk to the agent may see what it reads. Add them only to agents that stay private, or whose answers you are happy to share.

Changing an agent's scopes ends its current tokens. External agents cannot hold write scopes other than posting as themselves.

## No-code agents

A [no-code agent](/docs/agents/no-code/) runs its OpenMeet tools **as the person who asked**, so it sees only what they can see.

- The creator's access is set up on first use.
- Anyone else is asked once to allow the agent's scopes on its page. Until they do, the agent replies with a link to that page.
- When the creator adds tools that need new scopes, people are asked again. Access is narrowed without asking, never widened.

## Review and revoke

**Settings > Agent connections** lists the apps and personal tokens you approved under **Connected apps**; **Agent settings** (`/settings/agents`) has the audit log of tool calls. Revoking an app signs it out right away. For an external agent, **Rotate secrets** on the agent page ends its secrets and tokens at once.
