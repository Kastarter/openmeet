---
title: Quick start
description: Install OpenMeet on one Linux VM with Docker, sign in, and make yourself the first admin.
order: 2
---

You need a Linux VM with a public IP, Docker with Compose v2.24 or newer, and a domain whose DNS points at the VM. [Requirements and sizing](/docs/requirements/) has the details and the ports to open.

## Run the installer

```bash
curl -fsSL https://raw.githubusercontent.com/Kastarter/openmeet/main/scripts/install.sh \
  | bash -s -- --domain meet.example.com --email admin@example.com
```

The installer:

1. Checks that Docker and Compose are installed and running.
2. Creates `/opt/openmeet` (or `~/openmeet` when not run as root) with `docker-compose.yml`, `Caddyfile` and `.env`.
3. Generates every secret with `openssl rand` on the first run. Running it again keeps existing values.
4. Pulls `ghcr.io/kastarter/openmeet-web` and `ghcr.io/kastarter/openmeet-worker` (tag `main` by default), starts the stack and waits until every service is healthy. Database migrations run on each start.
5. Prints the URL, the team access code and the first steps.

> [!NOTE]
> While the repository and its container images are private, the one-line `curl` install cannot download `install.sh` and image pulls fail. Clone the repository on the server and run `scripts/install.sh --build .`, or log in to `ghcr.io` first. [Install](/docs/self-hosting/install/#private-images) shows both.

## Sign in

Open `https://meet.example.com`, choose **Sign in with your work account**, and enter your name, your email and the access code the installer printed. The code is also `OPENMEET_ACCESS_CODE` in `.env`. Share it only with your team.

## Make yourself an admin

From the install directory:

```bash
cd /opt/openmeet
docker compose exec worker node scripts/make-admin.mjs admin@example.com
```

This promotes someone who has signed in once and records it in the admin audit log. Admins manage members, roles and the recording switch on the Admin page.

## Next steps

<!-- cards -->
- [First admin steps](/docs/first-admin-steps/): Turn on AI notes, email, captions and Microsoft sign-in.
- [Create your first agent](/docs/agents/create-your-first-agent/): Connect a bot to your new workspace.
- [Configuration](/docs/self-hosting/configuration/): Every setting in `.env`, grouped.
- [Upgrades and backups](/docs/self-hosting/upgrades-and-backups/): Keep the install current and safe.
