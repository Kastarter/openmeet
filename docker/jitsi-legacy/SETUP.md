# OpenMeet Infra Setup

This repo does not commit the local `infra/docker-jitsi-meet` clone or runtime config. Recreate those files from upstream plus the local deltas below.

## Upstream Jitsi Clone

Clone `docker-jitsi-meet` at:

- Release tag: `stable-11031`
- Commit: `aa764157b47f56d6f6fe5acafccdfd2627c672a0`
- Local path: `infra/docker-jitsi-meet`

```sh
git clone --depth 1 --branch stable-11031 https://github.com/jitsi/docker-jitsi-meet.git infra/docker-jitsi-meet
cp infra/docker-jitsi-meet/env.example infra/docker-jitsi-meet/.env
```

The local `.env` is intentionally ignored. Real generated passwords and JWT secrets live only in `infra/docker-jitsi-meet/.env`.

## `.env` Deltas From `env.example`

Set these values in `infra/docker-jitsi-meet/.env` after copying `env.example`.

| Key | Local value |
| --- | --- |
| `AUTH_TYPE` | `jwt` |
| `BOSH_RELATIVE` | `true` |
| `CONFIG` | `./infra/jitsi-config` |
| `ENABLE_AUTH` | `1` |
| `ENABLE_FILE_RECORDING_SHARING` | `0` |
| `ENABLE_GUESTS` | `0` |
| `ENABLE_LETSENCRYPT` | `0` |
| `ENABLE_LOBBY` | `1` |
| `ENABLE_RECORDING` | `1` |
| `ENABLE_SERVICE_RECORDING` | `1` |
| `ENABLE_XMPP_WEBSOCKET` | `0` |
| `DISABLE_DEEP_LINKING` | `true` |
| `DISABLE_GRANT_MODERATOR` | `true` |
| `DISABLE_KICKOUT` | `true` |
| `DISABLE_POLLS` | `true` |
| `DISABLE_PRIVATE_CHAT` | `true` |
| `DISABLE_PROFILE` | `true` |
| `ENABLE_WELCOME_PAGE` | `false` |
| `HIDE_PREJOIN_DISPLAY_NAME` | `true` |
| `HIDE_PREJOIN_EXTRA_BUTTONS` | `no-audio,by-phone` |
| `HIDE_PREMEETING_BUTTONS` | `invite` |
| `IGNORE_CERTIFICATE_ERRORS` | `1` |
| `JIBRI_BREWERY_MUC` | `jibribrewery` |
| `JIBRI_RECORDER_PASSWORD` | `<secret: generated in infra/docker-jitsi-meet/.env>` |
| `JIBRI_RECORDER_USER` | `recorder` |
| `JIBRI_RECORDING_DIR` | `/recordings` |
| `JIBRI_XMPP_PASSWORD` | `<secret: generated in infra/docker-jitsi-meet/.env>` |
| `JIBRI_XMPP_USER` | `jibri` |
| `JICOFO_AUTH_PASSWORD` | `<secret: generated in infra/docker-jitsi-meet/.env>` |
| `JIGASI_TRANSCRIBER_PASSWORD` | `<secret: generated in infra/docker-jitsi-meet/.env>` |
| `JIGASI_XMPP_PASSWORD` | `<secret: generated in infra/docker-jitsi-meet/.env>` |
| `JVB_AUTH_PASSWORD` | `<secret: generated in infra/docker-jitsi-meet/.env>` |
| `JWT_APP_ID` | `openmeet` |
| `JWT_APP_SECRET` | `<secret: generated in infra/docker-jitsi-meet/.env; must match portal JWT_APP_SECRET>` |
| `PUBLIC_URL` | `https://localhost:8443` |
| `XMPP_AUTH_DOMAIN` | `auth.meet.jitsi` |
| `XMPP_DOMAIN` | `meet.jitsi` |
| `XMPP_HIDDEN_DOMAIN` | `hidden.meet.jitsi` |
| `XMPP_INTERNAL_MUC_DOMAIN` | `internal-muc.meet.jitsi` |
| `XMPP_MUC_DOMAIN` | `muc.meet.jitsi` |
| `XMPP_PORT` | `5222` |
| `XMPP_RECORDER_DOMAIN` | `recorder.meet.jitsi` |
| `XMPP_SERVER` | `xmpp.meet.jitsi` |
| `TOOLBAR_BUTTONS` | `microphone,camera,desktop,chat,raisehand,reactions,tileview,recording,settings,hangup` |
| `WHITEBOARD_COLLAB_SERVER_URL_BASE` | Managed by `scripts/start-all.sh` as `http://whiteboard.meet.jitsi` |

Use `infra/docker-jitsi-meet/gen-passwords.sh` to populate generated password values, then set `JWT_APP_SECRET` to the same local secret used by the portal.

## Jitsi Web Branding Overrides

Do not fork `jitsi-meet` for in-call branding. The reproducible override sources live in:

- `infra/jitsi-web-overrides/custom-config.js`
- `infra/jitsi-web-overrides/custom-interface_config.js`
- `infra/scripts/apply-web-overrides.sh`

The overrides use the portal's `@openmeet/ui` tokens from `portal/node_modules/@openmeet/ui/src/tokens.css`:

- Font: `Inter`, falling back to `system-ui, sans-serif`
- Primary dark: `#00b89c`
- Primary light: `#009688`
- Call background: `#161616`

Apply them to the ignored docker-jitsi-meet config directory after setup or after any config wipe:

```sh
infra/scripts/apply-web-overrides.sh
```

Then recreate only the web container so docker-jitsi-meet regenerates `config.js` and `interface_config.js` with the appended custom files:

```sh
docker compose --env-file infra/docker-jitsi-meet/.env -f infra/docker-jitsi-meet/docker-compose.yml up -d --no-deps --force-recreate web
```

Do not delete `infra/jitsi-config`; Prosody certs and runtime state live there.

## Jitsi Whiteboard

The pinned `docker-jitsi-meet` clone supplies the Excalidraw collaboration
service through its `whiteboard.yml` overlay. `scripts/start-all.sh` detects
that overlay, starts `whiteboard` with the Jitsi core services, and enables
this ignored runtime `.env` line on every launch:

```sh
WHITEBOARD_COLLAB_SERVER_URL_BASE=http://whiteboard.meet.jitsi
```

That value makes the Jitsi web nginx proxy `/socket.io/` to the backend while
browsers stay on the normal Jitsi HTTPS origin and certificate.
`settings-config.js` uses `PUBLIC_URL` as the collaboration URL fallback, so
do not set `WHITEBOARD_COLLAB_SERVER_PUBLIC_URL`.

Once `config.whiteboard.enabled` is true, `custom-config.js` inserts the
whiteboard button in the toolbar immediately before `tileview`.

## Jibri Recording Workaround

`infra/docker-jitsi-meet/jibri.yml` has local bind-mount edits for recordings and an ARM Selenium workaround:

```yaml
services:
  jibri:
    volumes:
      - ${CONFIG}/jibri:/config:Z
      - ./infra/recordings:/recordings:Z
      - ./infra/docker-jitsi-meet/jibri/launch-with-chromedriver.sh:/opt/jitsi/jibri/launch.sh:ro
    environment:
      - PUBLIC_URL=https://web
```

Create `infra/docker-jitsi-meet/jibri/launch-with-chromedriver.sh` with:

```sh
#!/bin/bash

exec java \
    -Dwebdriver.chrome.driver="/usr/bin/chromedriver" \
    -Djava.util.logging.config.file=/etc/jitsi/jibri/logging.properties \
    -Dconfig.file="/etc/jitsi/jibri/jibri.conf" \
    -jar /opt/jitsi/jibri/jibri.jar \
    --config "/etc/jitsi/jibri/config.json"
```

Make it executable:

```sh
chmod +x infra/docker-jitsi-meet/jibri/launch-with-chromedriver.sh
```

The `PUBLIC_URL=https://web` override lets Jibri connect to Jitsi over the Docker network while host browsers continue using `https://localhost:8443`.

## Generated Portal Client

The Prisma client output is ignored at `portal/generated/`. Regenerate it after install or schema changes:

```sh
npm --prefix portal run prisma:generate
```
