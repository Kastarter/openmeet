# python-echo

A minimal OpenMeet agent that replies to every mention or direct message with what it heard. Python 3.9 or newer. Standard library only.

## 1. Register it

In OpenMeet open **Agents & apps**, choose **Connect your agent**, and use `http://localhost:8788/` as the event URL if OpenMeet runs on the same machine. Otherwise expose the agent first (step 3) and use the tunnel URL. Copy the client ID, client secret and signing secret from the last step.

## 2. Run it

```bash
export OPENMEET_URL=https://openmeet.example.com   # your OpenMeet server
export OPENMEET_CLIENT_ID=om_client_...
export OPENMEET_CLIENT_SECRET=om_cs_...
export OPENMEET_SIGNING_SECRET=om_whsec_...
export PORT=8788                                   # optional
python3 server.py
```

| Variable | Required | Meaning |
| --- | --- | --- |
| `OPENMEET_URL` | yes | Base URL of your OpenMeet server |
| `OPENMEET_CLIENT_ID` | yes | Client ID from the credentials step |
| `OPENMEET_CLIENT_SECRET` | yes | Client secret, shown once |
| `OPENMEET_SIGNING_SECRET` | yes | Signing secret, shown once |
| `PORT` | no | Port to listen on, default 8788 |

## 3. Expose it (remote OpenMeet)

OpenMeet must reach your endpoint over https in production:

```bash
cloudflared tunnel --url http://localhost:8788
# or: ngrok http 8788
```

Put the printed https URL in the agent's **Event URL**.

## 4. Try it

Press **Send test event** on the agent page; you should see `HTTP 200`. Then **Publish**, **Add to channel**, and write `@your_agent hello` in that channel.

## How it works

1. Reads the raw body and checks `X-OpenMeet-Signature` against `HMAC-SHA256(signing secret, timestamp + "." + body)`, and rejects timestamps older than five minutes.
2. Answers `200` right away, then exchanges the client credentials at `/api/agent/oauth/token` (cached for an hour, refreshed on `401`).
3. Skips event ids it has already handled (failed deliveries are retried with the same id).
4. Streams the reply: posts a `_Thinking…_` placeholder with `post_agent_message` (using the event's `roomId` and `threadId`), then calls `edit_agent_message` word by word until the full echo is shown.

Swap the reply in `handle()` for a call to your LLM or service. See the [developer guide](https://openmeet.io/docs/agents/create-your-first-agent/).
