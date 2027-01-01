---
title: Shared teams
description: Run several teams on one server, require verified sign-in, and review memberships when upgrading an existing installation.
order: 2.5
---

Use shared teams when people need separate workspaces on the same OpenMeet server. A person can administer one team and be a member of another. Each signed-in browser or phone has its own active team. The default installation still uses a single workspace.

**Activation changes the database permanently.** Test on a restored copy first. Keep the new service behind a maintenance page until sign-in, permissions and any imported memberships have been checked.

![Two teams and a pending invitation in the Teams screen](/images/team-workspaces.png)

## What a team separates

Meetings, private notes, calendar events, messages, assistant conversations, files, Spaces, search results, notifications, personal rooms and agent grants follow the selected team. A member still needs the relevant room, meeting or document permission. Being a team administrator does not give someone automatic access to private notes.

The account, profile, sign-in providers, deployment operator, database and backing services are shared. This is application-level isolation. Use separate installations if the teams need different operators, provider credentials, encryption keys, data locations or backup schedules. Keep Rocket.Chat, PostgreSQL, storage, the meeting agent and other internal services off the public network. Give user-configured webhooks and MCP servers public HTTPS endpoints. Shared mode ignores `AGENTS_ALLOW_PRIVATE_URLS`. Give members access through OpenMeet.

Meeting links can still admit guests subject to the meeting's waiting room and passcode. A guest link never grants team membership. A signed-in person opening another team's link can switch if they belong to that team or join separately as a guest. See [meetings](/docs/using/meetings/).

## Configure sign-in

For a new Docker installation, first run the [installer](/docs/self-hosting/install/) with `--no-start` to generate secrets. For an upgrade, start with a backup of the installation directory and use the same image version for the web and worker services.

Edit the private `.env` next to `docker-compose.yml`. This example uses a mail relay that accepts implicit TLS.

```dotenv
OPENMEET_MULTI_TENANT=1
OPENMEET_EMAIL_OTP=1
OPENMEET_EMAIL_FROM=OpenMeet <meet@example.com>
OPENMEET_SMTP_HOST=mail.example.com
OPENMEET_SMTP_PORT=465
OPENMEET_SMTP_TLS=1
OPENMEET_DEV_LOGIN=0
```

Use your own sender and relay. The SMTP client supports implicit TLS with certificate verification, selected by `1` or port 465. It does not negotiate STARTTLS or submit a username and password. Use `OPENMEET_SMTP_TLS=0` only for an explicitly trusted private relay. A loopback relay can use plain SMTP by default. Alternatively set `RESEND_API_KEY` and `OPENMEET_EMAIL_FROM`. Resend takes precedence.

- **Email codes allow self-registration.** Anyone who can receive a code at an eligible address can create a private team. Joining an existing team requires an invitation for that verified address. The eight-digit code lasts five minutes. Rate limits and a three-attempt code limit apply.
- **Microsoft Entra ID** can be used instead of or alongside email codes. Set all four [Entra settings](/docs/self-hosting/configuration/). OpenMeet checks the configured tenant, application and signed ID token. A shared installation also requires a matching `email` and boolean `email_verified=true` on each sign-in. Test the actual claims before relying on this option. A preferred username alone is insufficient. If your provider omits the verified claim, use email codes. Leave email codes off if access should be restricted to the configured directory.
- **Legacy sign-in** through a team access code, developer password or an old browser session cannot open a shared workspace. The bootstrap list `OPENMEET_ADMIN_EMAILS` applies only to a single workspace.

For a non-Compose deployment, set `BETTER_AUTH_URL` to the public HTTPS origin with no path. Use the same origin for `OPENMEET_PORTAL_URL` and `NEXT_PUBLIC_PORTAL_URL`. Generate `BETTER_AUTH_SECRET` and `OPENMEET_SESSION_SECRET` separately with `openssl rand -hex 32`. Use an independent random secret of at least 32 characters for each configured operator endpoint and collaboration signing key. Keep the values identical across replicas of the same service. Do not use the example placeholders.

## Check the deployment boundary

1. Terminate HTTPS at a trusted proxy. The included Caddy configuration overwrites `X-OpenMeet-Client-IP`. On a different proxy set `OPENMEET_TRUSTED_IP_HEADER` only if the proxy overwrites that header and the application cannot be reached directly. Otherwise leave it unset. Requests without a trusted address share an anonymous rate limit in addition to mailbox limits.
2. Use a dedicated database and private bucket. Use a direct or session-pooled connection if `DATABASE_URL` selects a custom PostgreSQL schema. Place the required extensions in the selected schema. Keep database credentials that can run migrations restricted to deployment tooling when your host allows separate roles.
3. Configure Rocket.Chat as an internal provider. New team channels are private and recorded in OpenMeet. Review old provider accounts and directory-wide channels before activation. Historical channels without an OpenMeet team binding do not automatically appear in new teams.
4. Use private S3-compatible storage with conditional writes (`If-None-Match: *`) for browser recordings. Shared browser uploads are capped at 4 GiB per recording. File-drop imports require a dedicated `RECORDINGS_INGEST_SECRET` and meeting metadata. Keep the drop directory writable only by the recorder.
5. Test mail delivery, agent and AI providers, storage, the call path, and backups with synthetic data. Apply your own ingress, signup and capacity controls before allowing public registration.

## Activate from Docker Compose

Back up PostgreSQL, the object store, provider data and configuration together. Drain meetings and stop every older OpenMeet web, worker, collaboration and captions process, including replicas outside this Compose project. A rolling change from single to shared mode can mix authorization policies.

From the install directory, validate the selected image and settings before taking down a running installation.

```sh
docker compose config --quiet
docker compose pull
docker compose run --rm --no-deps -T worker npm run check:teams -- --require-shared
```

The preflight validates configuration locally. It cannot confirm that a message actually arrives or that the identity provider emits the required claims. With a verified backup, stop any earlier application services and start the stack. Skip the stop command on a fresh host.

```sh
docker compose --profile captions stop web worker collab meeting-agent
docker compose up -d --remove-orphans --wait --wait-timeout 600
docker compose logs --tail 50 migrate
```

The installer also performs the preflight and stops older application containers in its Compose project when run with `--upgrade` and the shared settings in its `.env`. It does not drain other hosts or take a backup. Use the [upgrade guide](/docs/self-hosting/upgrades-and-backups/) for subsequent upgrades.

## Activate from a checkout or a managed host

Give the web server, worker, collaboration server, meeting agent and migration job the same database and `OPENMEET_MULTI_TENANT=1`. With the production environment loaded, run these commands in `apps/web` on the new release.

```sh
npm run check:teams -- --require-shared
# Drain and stop earlier application processes before the next command.
npm run db:deploy
```

`db:deploy` applies the additive Prisma migrations, then runs a transaction that replaces the old global keys, marks memberships for review and records activation in `WorkspaceInstallation`. Re-running it with the same mode is safe. Start the new application processes together. A mode mismatch stops startup.

If the migration reports ambiguous ownership, the expansion transaction rolls back. Review legacy accounts with multiple memberships and meetings whose organizer, calendar or chat point to different teams. Reconcile the source records on a copy with the data owners. Confirm the database state before using Prisma's failed-migration recovery process. Never guess a team or mark a failed migration as applied.

## Review an existing installation

New sign-ins use an existing active membership or receive a private starter team. Earlier access-code and developer memberships are suspended for review. A previously verified account with a Microsoft identity keeps its active membership. Existing suspensions remain in force. Review the roster and earlier Microsoft bindings before reopening access.

Have each returning person sign in with a verified address. A team administrator can then use **Teams → Manage team → Review access**. Check the exact address and role. If an old administrator should return as a member, demote them before restoring access.

If the original team has no active administrator, an operator can identify the organization and pending memberships using a private database console.

```sql
SELECT o.id, o.name, u.email, m.role, m."requiresReview", m."deactivatedAt"
FROM "Membership" m
JOIN "Organization" o ON o.id = m."organizationId"
JOIN "User" u ON u.id = m."userId"
ORDER BY o.name, u.email;
```

After checking the person's identity and authority, run one of these in the install directory. Both commands record an audit entry. The second restores a membership flagged by activation and grants administrator access. It cannot override an ordinary suspension.

```sh
docker compose exec worker node scripts/make-admin.mjs person@example.com --team ORGANIZATION_ID
docker compose exec worker node scripts/make-admin.mjs person@example.com --team ORGANIZATION_ID --restore-legacy
```

## Verify before opening traffic

- Confirm `GET /api/health` reports `signIn.teams=true` and the intended sign-in methods. Use two independent browser profiles and a test inbox.
- Sign in, open **Teams**, create a team and invite the second address. Confirm the second account sees the invitation and can accept it. Invitations expire after seven days. Only a team administrator can send or revoke them.
- Schedule a meeting and create a private document. Switch teams and verify that search, calendar, chats and saved links respect the new team. The switch reloads tabs sharing the browser login and leaves active calls. A separately signed-in phone keeps its selection.
- Suspend a member. Confirm that access to that team ends, the other team still works and old delegated credentials cannot be reused. Reconnect any integrations that require new consent.

**Recovery after activation requires restoring the pre-activation backup** with its matching configuration, service versions and provider data. Switching the flag back does not reverse the schema change. Keep traffic closed during a restore and account for writes made since the backup.
