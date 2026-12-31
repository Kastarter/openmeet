---
title: Chat with a CLI agent
description: Connect a Mindwire daemon and talk to a coding agent from OpenMeet Chat.
order: 6
---

Use a private agent chat to work on a project with Codex CLI, Claude Code, Cursor, OpenCode, Grok Build or Antigravity. The agent runs on the computer you connect. It receives the prompts and files you send in this chat. OpenMeet gives it no access to your other conversations or meetings.

## Enable Mindwire

An administrator sets `OPENMEET_MINDWIRE_ENABLED=1` on the OpenMeet web service, applies the database migrations and restarts the service. Chat must already be configured. Use Microsoft sign-in in production. Shared access codes and meeting invitations cannot connect a computer. Developer sign-in is for isolated local testing only.

OpenMeet encrypts the connection using `AGENTS_SECRET_KEY` or, if unset, `BETTER_AUTH_SECRET`. Keep the key stable. Use a trusted OpenMeet server because it can decrypt the token. The token grants access to the whole daemon. Use a separate computer or isolated VM for each trust boundary. A working folder does not limit what an agent can access.

## Prepare the computer

If you already run an agent in the Oblien dashboard, open its **Connection** panel and copy the URL and API token separately. Otherwise, download the appropriate [Mindwire daemon release](https://github.com/oblien/mindwire/releases) and verify the binary against its published checksum. This integration was tested with v0.1.66.

Install and sign in to the CLI as the same operating system user that runs the daemon. For local development with OpenMeet and Mindwire on the same host, run the verified executable as an unprivileged user from your project folder. This example assumes it is on your path as `mindwired`.

```sh
export ADDR=127.0.0.1:8790
umask 077
mkdir -p "$HOME/.mindwire"
if [ ! -s "$HOME/.mindwire/daemon.token" ]; then
  openssl rand -hex 32 > "$HOME/.mindwire/daemon.token"
fi
export DAEMON_TOKEN="$(cat "$HOME/.mindwire/daemon.token")"
export AGENT_CWD="$PWD"
mindwired
```

The example saves the token in `~/.mindwire/daemon.token`. Keep it private and reuse it when restarting the daemon. For a remote daemon, use an HTTPS origin reachable from the **OpenMeet server**. The proxy must forward the Authorization header and stream event responses without buffering. The daemon must return HTTP 401 on an anonymous request to `/healthz`. OpenMeet rejects redirects and uses the same private-network restrictions as its other agent connections. In a container, localhost refers to that container. Production blocks private network targets by default.

## Connect and chat

1. In **Chat**, choose **New message → Connect a CLI agent** or **Agents & apps → New agent chat**.
2. Enter the Mindwire server URL, API token and absolute path of an existing folder on that host. Choose **Connect**. For the local example, the URL is `http://127.0.0.1:8790`.
3. Choose a ready CLI. If it needs installation or sign-in, complete that on the host and select **Refresh**.
4. Optionally name the conversation, then choose **Connect agent**. Without a name, OpenMeet uses the first prompt as the title.
5. Ask a question, attach a file or send a follow-up. Review tool requests before approving. Depending on the CLI, some commands and edits can run without a prompt.

![Choosing a ready CLI for a project in OpenMeet Chat](/images/mindwire-connect.png)

## History and disconnecting

Reopen a chat from **Agents & apps** to load its history and follow any running task. Switching chats or closing a tab leaves work running. Use **Stop** to cancel it first. For agents without a native queue, unsent follow-ups stay in the current view and are lost if you leave.

OpenMeet stores chat titles, agent choices and identifiers. Mindwire holds the transcript and attachments. **Remove chat** removes the OpenMeet entry permanently and leaves the daemon’s history intact.

To switch computers, change folders or rotate a token, choose **New agent chat → Disconnect**. This removes the saved connection and hides its chats. Reconnect to the same URL and folder to see them again. Disconnecting does not revoke the token on the daemon. Rotate it there if you suspect it has been exposed.
