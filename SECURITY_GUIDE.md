# Reviewing access boundaries in OpenMeet

Use this guide when changing how data enters, leaves or moves between teams. For a suspected vulnerability, follow [the private reporting process](SECURITY.md). For a deployment, use [the activation and recovery guide](apps/site/docs/self-hosting/teams.md).

## Establish the actor and resource

One account may be an administrator in one organization and a member in another. A meeting, room or document can have additional permissions inside its organization. Check both levels.

1. Resolve a full session through [auth.ts](apps/web/lib/auth.ts). The active organization comes from the authenticated session. An expected team supplied by a client can reject a stale request. It cannot select an organization. A session scoped to a link can act only on the exact meeting allowed by that link.
2. Constrain the resource query by the authenticated organization and the applicable visibility rule. Apply that predicate to the write as well as the read. Check counts on conditional updates and handle stale writes. For a missing or inaccessible private object, give the caller the same response.
3. Preserve scope through subordinate lookups, nested creates, upserts, count queries, notification recipients, file downloads and background work. Use composite keys for owned relations. Identity-only lookups are appropriate for account-wide settings such as the person's profile.
4. Before returning data from a search index, cached result, external provider or long-lived connection, check the authoritative membership and resource permission. For credentials that outlive the browser, use the team recorded at consent and recheck that grant.

## Code map

Paths below are relative to [apps/web](apps/web). The matching PostgreSQL tests are in [scripts](apps/web/scripts).

| Change | Check first | Regression coverage |
| --- | --- | --- |
| Sign-in and session scope | `lib/better-auth.ts`, `lib/workspaces/email-otp.ts`, `lib/workspaces/membership.ts`, `proxy.ts` | `team-signin.test.mjs`, `e2e/team-workspaces.spec.ts` |
| Invitations and administration | `lib/workspaces/service.ts`, `lib/org-admin/service.ts`. Serialize role changes and protect the final active administrator. | `teams.test.mjs`, `team-admin-cli.test.mjs` |
| Meetings, calendar, notes and search | `lib/meeting-access.ts`, `lib/calendar`, `lib/search`. Recheck visibility before returning even titles and snippets. | `team-resources.test.mjs` |
| Call admission and recordings | `lib/meeting-passcode.ts`, `lib/livekit.ts`, `lib/recording`. Check room admission before reading upload bytes or opening storage. | `team-calls.test.mjs`, `team-recordings.test.mjs` |
| Chat and AI | `lib/messaging/identity.ts`, `lib/messaging/workspace-rooms.ts`, `lib/messaging/ai-proposals.ts`. Require the local team binding as well as provider room access. | `team-messaging.test.mjs`, `ai-proposal-integrity.test.mjs` |
| Live updates | `lib/spaces/connection-access.ts` and the messaging event stream. Check the captured session again while connected. | `team-connections.test.mjs` |
| OAuth, MCP and agents | `lib/agent-gateway/eligibility.ts`, `lib/agents/url-safety.ts`, `lib/agents/webhook.ts`. Check eligibility on exchange, refresh, use and retry. | `team-agents.test.mjs`, `agent-url-safety.test.mjs` |
| Deployment and operator jobs | `lib/http/operator.ts`, `lib/postgres-schema.mjs`, `lib/workspaces/database-mode.mjs`, `prisma/enable-team-workspaces.sql` | `operator.test.mjs`, `team-migration.test.mjs`, `team-database.test.mjs`, `installer.test.mjs` |

## Client state and background work

- **Web.** Treat changing teams as a session change. The portal sends the account and team displayed on the page with API requests. Creation forms check both values on the server before saving. Drop in-memory views and subscriptions on sign-out and team switches. Keep the service worker's allowlist limited to public static assets. Key any local draft by the complete account and resource scope. Keep private prompts out of links.
- **Mobile.** The [session provider](apps/mobile/src/lib/session.tsx) and [query boundary](apps/mobile/src/lib/query/session-cache.tsx) own account changes. Late responses must not change another session's cookies, cached data or sign-in state. Keep shared-team drafts and query data out of persistent storage.
- **Jobs.** Derive the destination team from the authoritative record. Internal credentials grant cross-team service access and belong only on trusted servers. Protect work with a conditional claim, bound each batch and make retries idempotent. Avoid logging payloads, tokens, mail contents or raw provider errors.
- **Providers.** A team suspension blocks access through OpenMeet. Existing copies delivered to external systems, email inboxes or devices cannot be recalled. Test provider-side revocation and active call behavior separately on the target deployment.

## Review a change

Run the [checks in CONTRIBUTING.md](CONTRIBUTING.md#checks-to-run) against disposable data. Establish an allowed request before checking denial. Use an account in two organizations with different roles, an unrelated account and a meeting guest. Switch teams, repeat an old request, suspend the member and retry an existing credential. Verify both the response and the absence of side effects in the database, storage and outbound services.

Check the single-workspace path as well. An additive schema migration must work before any shared activation. Once activated, a database must refuse application processes running with the previous mode.
