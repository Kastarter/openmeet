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
- Share `OPENMEET_ACCESS_CODE` with your team only. Anyone with it can sign in.
- Back up `.env` somewhere safe. It holds the secrets that sign sessions and encrypt agent secrets.
- Leave `AGENTS_ALLOW_PRIVATE_URLS` off unless agents must reach internal hosts. With it off, agents and their MCP servers can reach only public `https` addresses.

## How OpenMeet protects data

- Every API call rechecks access: room membership before every chat write, meeting visibility for notes, transcripts and recordings, and the person's own access for every agent tool call.
- Link guests can open only the meeting they joined.
- Files in chat are served only through an authenticated proxy that forces unsafe types to download.
- Agent webhooks are signed, agent and MCP secrets are encrypted at rest, and every agent tool call is in an audit log.
- Write tools for agents need a dry run, a confirmation and an idempotency key.
