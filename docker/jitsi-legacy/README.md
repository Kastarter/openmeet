# OpenMeet Media Infra

This directory contains the local Jitsi media stack for OpenMeet.

## Layout

- Docker Jitsi Meet repo: `./infra/docker-jitsi-meet`
- Jitsi environment file: `./infra/docker-jitsi-meet/.env`
- Jitsi runtime config: `./infra/jitsi-config`

## Start And Stop

From `./infra/docker-jitsi-meet`:

```sh
docker compose up -d
docker compose down
```

The local web UI is configured for:

- HTTP: `http://localhost:8000`
- HTTPS: `https://localhost:8443`

Self-signed TLS is expected for local development.

## JWT Auth

Local JWT auth is enabled in `./infra/docker-jitsi-meet/.env`.

- `JWT_APP_ID` is set to `openmeet`
- `JWT_APP_SECRET` is stored in `.env`

Do not copy the JWT secret into docs or source files; portal code should read it from environment/configuration.
