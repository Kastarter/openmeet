# Security policy

## Reporting a vulnerability

Report vulnerabilities privately through GitHub Security Advisories:

1. Open the repository's **Security** tab.
2. Select **Report a vulnerability**.
3. Fill in the form.

Do not open a public issue, pull request, or discussion for a security problem.

Please include:

- The affected component, file, or endpoint.
- Steps to reproduce, or a proof of concept.
- The impact you expect, such as data exposure or privilege escalation.
- The commit or version you tested.

## What to expect

These are targets, not guarantees. OpenMeet is maintained by volunteers.

| Step | Target |
|---|---|
| Acknowledge the report | 3 business days |
| Initial assessment and severity | 10 business days |
| Fix for critical and high severity issues | 30 days |
| Fix for medium and low severity issues | 90 days |

We will keep you updated in the advisory thread. When a fix ships, we publish the advisory and credit you unless you ask us not to.

Please give us a reasonable chance to fix the issue before you disclose it publicly.

## Supported versions

OpenMeet has no tagged release yet. Only the `main` branch receives security fixes. This section will list supported release lines once the first release is out.

## Scope

For design and review, see the [security guide](SECURITY_GUIDE.md). Operators can follow the [shared deployment runbook](apps/site/docs/self-hosting/teams.md).

In scope:

- The web app in `apps/web`, including API routes, the agent gateway (OAuth, MCP, and REST), the notes worker, and the captions relay.
- The desktop shell in `apps/desktop`.
- The `@openmeet/ui` package in `packages/ui`.
- The default configuration in `docker-compose.yml` files and `scripts/`.

Out of scope:

- Vulnerabilities in third-party services that OpenMeet connects to, such as Rocket.Chat, PostgreSQL, MinIO, or AI providers. Report those to the upstream project. Tell us if OpenMeet's integration makes the issue worse.
- Deployments that ignore documented settings, for example `OPENMEET_DEV_LOGIN=1` in production or secrets placed in `NEXT_PUBLIC_*` variables.
- The development-only LiveKit config under `docker/livekit/`, which is not meant for production.
- Denial of service through high request volume, and findings from automated scanners without a demonstrated impact.
- Social engineering and physical attacks.

## Safe harbor

We will not pursue legal action against good-faith research that follows this policy, avoids privacy violations and service disruption, and only uses accounts and data you own or have permission to test.
