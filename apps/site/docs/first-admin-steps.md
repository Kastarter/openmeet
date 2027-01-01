---
title: First admin steps
description: What to set up after the installer finishes, from the first admin to AI, email and captions.
order: 4
---

Run these from the install directory (`/opt/openmeet`, or `~/openmeet` without root). After you change `.env`, apply it with `docker compose up -d`.

## Shared teams

On a [shared installation](/docs/self-hosting/teams/), sign in with a verified account. Open **Teams** to create a team or accept an invitation. The creator is its first administrator. Use **Manage team** to review members and assign roles. Existing administrators should review memberships from earlier access-code installations before restoring access.

## Become an admin in a single workspace

1. Open `https://<domain>`, choose **Sign in with your work account**, and enter your name, your email and the access code the installer printed (`OPENMEET_ACCESS_CODE` in `.env`). Without an email you join as a meeting guest instead.
2. Promote yourself:

   ```bash
   docker compose exec worker node scripts/make-admin.mjs you@example.com
   ```

   It promotes someone who has signed in once and records it in the admin audit log. Organization roles are `admin` and `member`.

## Add Microsoft sign-in to a single workspace

To let people sign in with Microsoft Entra ID, and promote admins automatically:

1. Register an app in Entra ID with the redirect URI `https://<domain>/api/auth/callback/microsoft`.
2. Set `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET` and `ENTRA_REDIRECT_URI` in `.env`.
3. Put the people who should be admins in `OPENMEET_ADMIN_EMAILS`, comma-separated. It only promotes verified Microsoft sign-ins.
4. Run `docker compose up -d`.

Microsoft sign-in is turned on only when all four `ENTRA_*` values are set.

## Chat for access-code members

Chat normally needs a verified Microsoft identity. The installer sets `OPENMEET_MESSAGING_PILOT=1` so people who sign in with the access code can use chat too. Set it to `0` once everyone signs in with Microsoft.

## Turn on AI

AI notes, OpenMeet AI and Meeting AI need an LLM. Pick one:

```dotenv title=".env: Amazon Bedrock"
LLM_PROVIDER=bedrock
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
BEDROCK_MODEL_ID=...
BEDROCK_FAST_MODEL_ID=...
```

```dotenv title=".env: OpenAI-compatible server (vLLM, Ollama, LiteLLM)"
LLM_PROVIDER=openai-compatible
LLM_OPENAI_BASE_URL=http://llm.internal:8000/v1
LLM_OPENAI_API_KEY=...
LLM_OPENAI_MODEL=...
LLM_OPENAI_FAST_MODEL=...
```

The fast model is used for quick jobs such as caption translation and naming threads.

## Optional extras

| Feature | What to do |
| --- | --- |
| Invite email | Set `OPENMEET_SMTP_HOST`, `OPENMEET_SMTP_PORT` and `OPENMEET_EMAIL_FROM`. Without SMTP, sharing falls back to copying the link. |
| Live captions and translation | See [Live captions](/docs/self-hosting/live-captions/). |
| Server-side recording | See [Recording](/docs/self-hosting/recording/). |
| Web research for OpenMeet AI | On by default through the bundled SearXNG. See [Configuration](/docs/self-hosting/configuration/#ai). |

## Admin page

Admins see an **Admin** page with members, roles and the **Allow recording** switch for the organization. Role changes and the recording switch are written to an append-only audit log.
