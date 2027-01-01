# syntax=docker/dockerfile:1.7
#
# OpenMeet web app and background worker images.
# Build from the repository root:
#
#   docker build -f apps/web/Dockerfile --target web    -t openmeet-web .
#   docker build -f apps/web/Dockerfile --target worker -t openmeet-worker .
#
# The web image runs the Next.js standalone server on port 3000.
# The worker image runs scripts/worker.mjs and also carries the Prisma CLI, so
# deploy/docker-compose.yml uses it to apply migrations before the app starts.
# The same image runs the meeting agent (scripts/meeting-agent.mjs, which loads
# lib/speech through jiti and tsconfig.json paths).
#
# No NEXT_PUBLIC_* values are set at build time, so server code reads them at
# runtime and one image works for any domain. Client components that read
# NEXT_PUBLIC_SUPPORT_EMAIL or NEXT_PUBLIC_CAPTIONS_WS_URL see them only when
# they are passed as build args.

ARG NODE_VERSION=22

FROM node:${NODE_VERSION}-bookworm-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates openssl tini \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# ---------------------------------------------------------------------------
# Dependencies
# ---------------------------------------------------------------------------

FROM base AS deps
COPY package.json package-lock.json .npmrc ./
COPY apps/web/package.json apps/web/
COPY packages/ui/package.json packages/ui/
RUN --mount=type=cache,target=/root/.npm \
  npm ci --no-audit --no-fund \
  && mkdir -p apps/web/node_modules packages/ui/node_modules

FROM base AS prod-deps
COPY package.json package-lock.json .npmrc ./
COPY apps/web/package.json apps/web/
COPY packages/ui/package.json packages/ui/
RUN --mount=type=cache,target=/root/.npm \
  npm ci --omit=dev --no-audit --no-fund \
  && mkdir -p apps/web/node_modules

# ---------------------------------------------------------------------------
# Build
# ---------------------------------------------------------------------------

FROM deps AS builder
ARG NEXT_PUBLIC_SUPPORT_EMAIL=""
ARG NEXT_PUBLIC_CAPTIONS_WS_URL=""
COPY apps/web apps/web
COPY packages/ui packages/ui
# prisma.config.ts reads DATABASE_URL. Nothing connects during the build.
ENV DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build
RUN cd apps/web && npx prisma generate
RUN set -e; \
  if [ -n "$NEXT_PUBLIC_SUPPORT_EMAIL" ]; then export NEXT_PUBLIC_SUPPORT_EMAIL; else unset NEXT_PUBLIC_SUPPORT_EMAIL; fi; \
  if [ -n "$NEXT_PUBLIC_CAPTIONS_WS_URL" ]; then export NEXT_PUBLIC_CAPTIONS_WS_URL; else unset NEXT_PUBLIC_CAPTIONS_WS_URL; fi; \
  BETTER_AUTH_URL=https://build.invalid BETTER_AUTH_SECRET=build-only-placeholder-never-used-at-runtime \
  NEXT_OUTPUT_STANDALONE=1 NODE_OPTIONS=--max-old-space-size=4096 npm run build -w apps/web

# ---------------------------------------------------------------------------
# Web
# ---------------------------------------------------------------------------

FROM base AS web
ENV FFMPEG_PATH=/usr/bin/ffmpeg
ENV NODE_ENV=production \
  PORT=3000 \
  HOSTNAME=0.0.0.0
# LibreOffice converts Meeting AI files to docx/pdf and renders Office
# previews in chat. Headless (-nogui) packages only; Noto covers Arabic.
# ffmpeg remuxes browser call recordings so they seek (lib/recording).
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    libreoffice-writer-nogui libreoffice-calc-nogui libreoffice-impress-nogui \
    fonts-noto-core fonts-dejavu-core ffmpeg \
  && rm -rf /var/lib/apt/lists/*
COPY --from=builder --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=builder --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=node:node /app/apps/web/public ./apps/web/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "apps/web/server.js"]

# ---------------------------------------------------------------------------
# Worker (also runs migrations)
# ---------------------------------------------------------------------------

FROM base AS worker
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg \
  && rm -rf /var/lib/apt/lists/*
ENV FFMPEG_PATH=/usr/bin/ffmpeg
ENV NODE_ENV=production \
  NPM_CONFIG_UPDATE_NOTIFIER=false \
  JIBRI_RECORDINGS_DIR=/data/recordings \
  AI_WORK_DIR=/data/work
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/apps/web/node_modules ./apps/web/node_modules
COPY --from=builder /app/apps/web/generated ./apps/web/generated
COPY apps/web/package.json apps/web/prisma.config.ts apps/web/tsconfig.json ./apps/web/
COPY apps/web/prisma ./apps/web/prisma
COPY apps/web/scripts ./apps/web/scripts
COPY apps/web/lib ./apps/web/lib
RUN mkdir -p /data/recordings /data/work && chown -R node:node /data
WORKDIR /app/apps/web
USER node
ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["node", "scripts/worker.mjs"]
