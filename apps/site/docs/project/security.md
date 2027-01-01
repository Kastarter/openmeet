---
title: Security
description: How to report a vulnerability, what is in scope, and the security settings to get right on your server.
order: 3
---

## Report a vulnerability

Report vulnerabilities privately through GitHub Security Advisories: open the repository's **Security** tab, choose **Report a vulnerability** and fill in the form. Do not open a public issue, pull request or discussion for a security problem.

Include the affected component, file or endpoint, steps to reproduce, the impact you expect, and the commit or version you tested.

| Step | Target |
| --- | --- |
| Acknowledge the report | 3 business days |
| Initial assessment and severity | 10 business days |
| Fix for critical and high severity issues | 30 days |
| Fix for medium and low severity issues | 90 days |

These are targets, not guarantees: OpenMeet is maintained by volunteers. OpenMeet has no tagged release yet, so only the `main` branch receives security fixes. The full policy, scope and safe harbor are in [SECURITY.md](https://github.com/Kastarter/openmeet/blob/main/SECURITY.md).

## In scope

- The web app in `apps/web`, including API routes, the agent gateway (OAuth, MCP and REST), the notes worker and the captions relay.
- The desktop shell in `apps/desktop`.
- The `@openmeet/ui` package in `packages/ui`.
- The default configuration in `docker-compose.yml` files and `scripts/`.

Deployments that ignore documented settings are out of scope, for example `OPENMEET_DEV_LOGIN=1` in production or secrets in `NEXT_PUBLIC_*` variables.

## Settings to get right

- Keep `OPENMEET_DEV_LOGIN` unset or `0` in production. It lets anyone sign in as anyone.
- Never put a secret in a `NEXT_PUBLIC_*` variable. Those are sent to browsers.
- Share `OPENMEET_ACCESS_CODE` only within a trusted single workspace. Anyone with the code can enter an email address. Use [shared teams](/docs/self-hosting/teams/) when separate groups need verified sign-in.
- Keep the application behind an exclusive ingress that overwrites any configured client IP header. Restrict direct access to the database, Rocket.Chat and storage.
- Back up `.env` somewhere safe. It holds the secrets that sign sessions and encrypt agent secrets.
- Only a single-workspace installation can opt into private agent URLs. Shared teams require public HTTPS endpoints for user-defined webhooks and MCP servers.

## How OpenMeet protects data

- Shared sessions carry one active team. Requests load the current membership and role from the server. Switching teams leaves other devices alone. Suspending a member revokes their sessions and delegated grants for that team.
- The service worker stores only the public application shell and static bundles. Shared-mode mobile lists and drafts stay in memory.

- Every API call rechecks access: room membership before every chat write, meeting visibility for notes, transcripts and recordings, and the person's own access for every agent tool call.
- Link guests can open only the meeting they joined.
- Files in chat are served only through an authenticated proxy that forces unsafe types to download.
- Agent webhooks are signed, agent and MCP secrets are encrypted at rest, and every agent tool call is in an audit log.
- Write tools for agents need a dry run, a confirmation and an idempotency key.
