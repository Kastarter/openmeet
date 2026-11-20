#!/usr/bin/env bash
set -euo pipefail

# Starts the local dev stack: Postgres, MinIO, Mailpit, the web app, the
# captions relay, and the notes worker.
#
# TODO(livekit): the Jitsi parts of this script (JITSI_DIR, PUBLIC_URL and
# JVB_ADVERTISE_IPS syncing, whiteboard and Jibri overlays) are legacy and will
# be replaced when the video layer moves to LiveKit.
#
# Configuration (all optional):
#   OPENMEET_LAN_IP     Serve over HTTPS on this LAN address so other devices
#                       can join. Unset means localhost only.
#   OPENMEET_JITSI_DIR  Path to a docker-jitsi-meet checkout with a .env file.
#   OPENMEET_SEED_DEMO  Set to 1 to load demo fixtures.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORTAL_DIR="${ROOT_DIR}/apps/web"
JITSI_DIR="${OPENMEET_JITSI_DIR:-${ROOT_DIR}/infra/docker-jitsi-meet}"
JITSI_ENV="${JITSI_DIR}/.env"
PID_FILE="${PORTAL_DIR}/.next/openmeet-dev.pid"
LOG_FILE="${PORTAL_DIR}/.next/openmeet-dev.log"
CAPTIONS_PID_FILE="${PORTAL_DIR}/.next/openmeet-captions.pid"
CAPTIONS_LOG_FILE="${PORTAL_DIR}/.next/openmeet-captions.log"
WORKER_PID_FILE="${PORTAL_DIR}/.next/openmeet-worker.pid"
WORKER_LOG_FILE="${PORTAL_DIR}/.next/openmeet-worker.log"
CAPTIONS_FINALIZE_SECRET_FILE="${CAPTIONS_FINALIZE_SECRET_FILE:-${PORTAL_DIR}/.next/cache/captions-finalize-secret}"
PORTAL_PORT="${PORTAL_PORT:-3000}"
LAN_IP="${OPENMEET_LAN_IP:-}"
PORTAL_ORIGIN="${OPENMEET_PORTAL_URL:-${NEXT_PUBLIC_PORTAL_URL:-http://localhost:3000}}"
JITSI_ORIGIN="${JITSI_URL:-${NEXT_PUBLIC_JITSI_URL:-https://localhost:8443}}"
CAPTIONS_WS_PORT="${CAPTIONS_WS_PORT:-8790}"
CAPTIONS_WS_SCHEME="ws"
PORTAL_DEV_SCHEME="http"
PORTAL_CERT_DIR="${PORTAL_DIR}/.next/certificates"
PORTAL_HTTPS_KEY="${PORTAL_CERT_DIR}/openmeet-lan-key.pem"
PORTAL_HTTPS_CERT="${PORTAL_CERT_DIR}/openmeet-lan-cert.pem"

if [[ -n "${LAN_IP}" ]]; then
  PORTAL_DEV_SCHEME="https"
  CAPTIONS_WS_SCHEME="wss"
  PORTAL_ORIGIN="${OPENMEET_PORTAL_URL:-${NEXT_PUBLIC_PORTAL_URL:-https://${LAN_IP}:3000}}"
  JITSI_ORIGIN="${JITSI_URL:-${NEXT_PUBLIC_JITSI_URL:-https://${LAN_IP}:8443}}"
fi

CAPTIONS_WS_URL="${NEXT_PUBLIC_CAPTIONS_WS_URL:-${CAPTIONS_WS_SCHEME}://${LAN_IP:-localhost}:${CAPTIONS_WS_PORT}}"

# In-place sed that works with both GNU and BSD sed.
sed_inplace() {
  local expression="$1"
  local file_path="$2"
  local tmp_file

  tmp_file="$(mktemp)"
  sed -E "${expression}" "${file_path}" >"${tmp_file}" && cat "${tmp_file}" >"${file_path}"
  rm -f "${tmp_file}"
}

require_file() {
  local file_path="$1"

  if [[ ! -f "${file_path}" ]]; then
    printf 'Missing required file: %s\n' "${file_path}" >&2
    exit 1
  fi
}

process_cwd() {
  local pid="$1"

  lsof -a -p "${pid}" -d cwd -Fn 2>/dev/null | awk '/^n/ { sub(/^n/, ""); print; exit }'
}

stop_pid() {
  local pid="$1"
  local label="$2"

  if ! kill -0 "${pid}" >/dev/null 2>&1; then
    return 0
  fi

  printf 'Stopping %s process %s\n' "${label}" "${pid}"
  kill "${pid}" || true

  for _ in $(seq 1 20); do
    if ! kill -0 "${pid}" >/dev/null 2>&1; then
      return 0
    fi

    sleep 1
  done

  kill -9 "${pid}" >/dev/null 2>&1 || true
}

stop_portal_listener_on_port() {
  local port="$1"
  local label="$2"
  local pid

  while IFS= read -r pid; do
    if [[ -z "${pid}" ]]; then
      continue
    fi

    local cwd
    cwd="$(process_cwd "${pid}")"

    if [[ "${cwd}" != "${PORTAL_DIR}" ]]; then
      printf '%s port %s is already used by pid %s outside %s (%s)\n' \
        "${label}" "${port}" "${pid}" "${PORTAL_DIR}" "${cwd:-unknown}" >&2
      exit 1
    fi

    stop_pid "${pid}" "${label} orphan listener on :${port}"
  done < <(lsof -nP -tiTCP:"${port}" -sTCP:LISTEN 2>/dev/null || true)
}

is_project_notes_worker() {
  local pid="$1"

  if ! kill -0 "${pid}" >/dev/null 2>&1; then
    return 1
  fi

  local cwd
  cwd="$(process_cwd "${pid}")"

  if [[ "${cwd}" != "${PORTAL_DIR}" ]]; then
    return 1
  fi

  local command
  command="$(ps -p "${pid}" -o command= 2>/dev/null || true)"
  [[ "${command}" == *"scripts/worker.mjs"* ]]
}

stop_orphan_notes_workers() {
  local keep_pid="${1:-}"
  local pid

  while IFS= read -r pid; do
    if [[ -z "${pid}" || "${pid}" == "${keep_pid}" ]]; then
      continue
    fi

    if is_project_notes_worker "${pid}"; then
      stop_pid "${pid}" "notes worker orphan"
    fi
  done < <(pgrep -f 'scripts/worker\.mjs' 2>/dev/null || true)
}

wait_for_url() {
  local name="$1"
  local url="$2"
  local -a curl_flags=()

  if (($# > 2)); then
    curl_flags=("${@:3}")
  fi

  for _ in $(seq 1 90); do
    local status

    if ((${#curl_flags[@]} > 0)); then
      status="$(curl --connect-timeout 2 --max-time 5 "${curl_flags[@]}" -o /dev/null -s -w '%{http_code}' "${url}" || true)"
    else
      status="$(curl --connect-timeout 2 --max-time 5 -o /dev/null -s -w '%{http_code}' "${url}" || true)"
    fi

    if [[ "${status}" =~ ^(2|3)[0-9][0-9]$ ]]; then
      printf '%s ready: %s (%s)\n' "${name}" "${url}" "${status}"
      return 0
    fi

    sleep 2
  done

  printf '%s did not become ready: %s\n' "${name}" "${url}" >&2
  return 1
}

wait_for_postgres() {
  for _ in $(seq 1 60); do
    if docker exec openmeet-portal-postgres pg_isready -U openmeet -d openmeet >/dev/null 2>&1; then
      printf 'Postgres ready: localhost:5433\n'
      return 0
    fi

    sleep 2
  done

  printf 'Postgres did not become ready on localhost:5433\n' >&2
  return 1
}

ensure_portal_https_cert() {
  if [[ "${PORTAL_DEV_SCHEME}" != "https" ]]; then
    return 0
  fi

  # Reuse the existing cert only while it still covers the current LAN IP.
  # A cert for a stale IP fails in every browser with a name mismatch.
  if [[ -f "${PORTAL_HTTPS_KEY}" && -f "${PORTAL_HTTPS_CERT}" ]] \
    && openssl x509 -in "${PORTAL_HTTPS_CERT}" -noout -ext subjectAltName 2>/dev/null \
      | grep -q "IP Address:${LAN_IP}\b"; then
    return 0
  fi

  mkdir -p "${PORTAL_CERT_DIR}"
  rm -f "${PORTAL_HTTPS_KEY}" "${PORTAL_HTTPS_CERT}"
  openssl req \
    -x509 \
    -newkey rsa:2048 \
    -sha256 \
    -days 30 \
    -nodes \
    -keyout "${PORTAL_HTTPS_KEY}" \
    -out "${PORTAL_HTTPS_CERT}" \
    -subj "/CN=${LAN_IP}" \
    -addext "subjectAltName=DNS:localhost,IP:127.0.0.1,IP:${LAN_IP}" >/dev/null 2>&1
}

ensure_captions_finalize_secret() {
  # Owner-only dir; the secret must never be group/world-readable, even briefly.
  install -d -m 700 "$(dirname "${CAPTIONS_FINALIZE_SECRET_FILE}")"

  if [[ -n "${CAPTIONS_FINALIZE_SECRET:-}" ]]; then
    return 0
  fi

  if [[ -f "${CAPTIONS_FINALIZE_SECRET_FILE}" ]]; then
    chmod 600 "${CAPTIONS_FINALIZE_SECRET_FILE}" || true
    CAPTIONS_FINALIZE_SECRET="$(tr -d '\r\n' <"${CAPTIONS_FINALIZE_SECRET_FILE}")"
  fi

  if [[ -z "${CAPTIONS_FINALIZE_SECRET:-}" ]]; then
    CAPTIONS_FINALIZE_SECRET="$(openssl rand -hex 32)"
    # Write atomically under a restrictive umask so there is no world-readable window.
    local old_umask
    old_umask="$(umask)"
    umask 077
    printf '%s\n' "${CAPTIONS_FINALIZE_SECRET}" >"${CAPTIONS_FINALIZE_SECRET_FILE}"
    umask "${old_umask}"
  fi
}

start_portal_dev() {
  mkdir -p "${PORTAL_DIR}/.next"
  ensure_captions_finalize_secret
  ensure_portal_https_cert

  if ! ([[ -f "${PID_FILE}" ]] && kill -0 "$(cat "${PID_FILE}")" >/dev/null 2>&1); then
    stop_portal_listener_on_port "${PORTAL_PORT}" "Portal"
    rm -f "${PID_FILE}"
  fi

  if curl --connect-timeout 2 --max-time 5 -k -fsS "${PORTAL_ORIGIN}/login" >/dev/null 2>&1; then
    printf 'Portal already ready: %s\n' "${PORTAL_ORIGIN}"
    return 0
  fi

  if [[ -f "${PID_FILE}" ]] && kill -0 "$(cat "${PID_FILE}")" >/dev/null 2>&1; then
    printf 'Waiting for existing portal dev process %s\n' "$(cat "${PID_FILE}")"
  else
    printf 'Starting portal dev server on %s\n' "${PORTAL_ORIGIN}"
    (
      cd "${PORTAL_DIR}"
      local -a npm_args=(npm run dev)

      if [[ "${PORTAL_DEV_SCHEME}" == "https" ]]; then
        npm_args+=(
          --
          --experimental-https
          --experimental-https-key "${PORTAL_HTTPS_KEY}"
          --experimental-https-cert "${PORTAL_HTTPS_CERT}"
          -H 0.0.0.0
        )
      fi

      env \
        OPENMEET_PORTAL_URL="${PORTAL_ORIGIN}" \
        NEXT_PUBLIC_PORTAL_URL="${PORTAL_ORIGIN}" \
        NEXT_PUBLIC_CAPTIONS_WS_URL="${CAPTIONS_WS_URL}" \
        NEXT_PUBLIC_RECORDING_AVAILABLE="${NEXT_PUBLIC_RECORDING_AVAILABLE:-true}" \
        JITSI_URL="${JITSI_ORIGIN}" \
        NEXT_PUBLIC_JITSI_URL="${JITSI_ORIGIN}" \
        JITSI_JWT_SUB="${JITSI_JWT_SUB:-${JITSI_ORIGIN#https://}}" \
        OPENMEET_SMTP_HOST="${OPENMEET_SMTP_HOST:-127.0.0.1}" \
        OPENMEET_SMTP_PORT="${OPENMEET_SMTP_PORT:-1025}" \
        OPENMEET_EMAIL_FROM="${OPENMEET_EMAIL_FROM:-OpenMeet <meet@example.com>}" \
        CAPTIONS_FINALIZE_SECRET="${CAPTIONS_FINALIZE_SECRET}" \
        DATABASE_URL="${DATABASE_URL:-postgresql://openmeet:openmeet@127.0.0.1:5433/openmeet?schema=public}" \
        JIBRI_RECORDINGS_DIR="${JIBRI_RECORDINGS_DIR:-${ROOT_DIR}/infra/recordings}" \
        JIBRI_FFMPEG_IMAGE="${JIBRI_FFMPEG_IMAGE:-jitsi/jibri:stable-11031}" \
        S3_ENDPOINT="${S3_ENDPOINT:-http://127.0.0.1:9100}" \
        S3_PUBLIC_ENDPOINT="${S3_PUBLIC_ENDPOINT:-http://127.0.0.1:9100}" \
        S3_ACCESS_KEY_ID="${S3_ACCESS_KEY_ID:-openmeet}" \
        S3_SECRET_ACCESS_KEY="${S3_SECRET_ACCESS_KEY:-openmeet-recordings-local}" \
        S3_BUCKET="${S3_BUCKET:-recordings}" \
        S3_REGION="${S3_REGION:-us-east-1}" \
        "${npm_args[@]}" >"${LOG_FILE}" 2>&1 &
      printf '%s\n' "$!" >"${PID_FILE}"
    )
  fi

  wait_for_url "Portal" "${PORTAL_ORIGIN}/login" -k
}

start_captions_server() {
  mkdir -p "${PORTAL_DIR}/.next"
  ensure_captions_finalize_secret
  ensure_portal_https_cert

  if ! ([[ -f "${CAPTIONS_PID_FILE}" ]] && kill -0 "$(cat "${CAPTIONS_PID_FILE}")" >/dev/null 2>&1); then
    stop_portal_listener_on_port "${CAPTIONS_WS_PORT}" "Captions relay"
    rm -f "${CAPTIONS_PID_FILE}"
  fi

  if [[ -f "${CAPTIONS_PID_FILE}" ]] && kill -0 "$(cat "${CAPTIONS_PID_FILE}")" >/dev/null 2>&1; then
    printf 'Captions relay already running: %s\n' "$(cat "${CAPTIONS_PID_FILE}")"
    return 0
  fi

  printf 'Starting captions relay on %s\n' "${CAPTIONS_WS_URL}"
  (
    cd "${PORTAL_DIR}"
    local -a captions_env=(
      "CAPTIONS_WS_PORT=${CAPTIONS_WS_PORT}"
      "CAPTIONS_FINALIZE_URL=${CAPTIONS_FINALIZE_URL:-${PORTAL_ORIGIN}/api/captions/finalize}"
      "CAPTIONS_FINALIZE_SECRET=${CAPTIONS_FINALIZE_SECRET}"
      "NEXT_PUBLIC_CAPTIONS_WS_URL=${CAPTIONS_WS_URL}"
      "OPENMEET_PORTAL_URL=${PORTAL_ORIGIN}"
      "NEXT_PUBLIC_PORTAL_URL=${PORTAL_ORIGIN}"
      "CAPTIONS_ALLOWED_ORIGINS=${CAPTIONS_ALLOWED_ORIGINS:-${PORTAL_ORIGIN}}"
    )

    if [[ "${CAPTIONS_WS_URL}" == wss://* ]]; then
      captions_env+=(
        "CAPTIONS_TLS_KEY=${CAPTIONS_TLS_KEY:-${PORTAL_HTTPS_KEY}}"
        "CAPTIONS_TLS_CERT=${CAPTIONS_TLS_CERT:-${PORTAL_HTTPS_CERT}}"
      )
    fi

    if [[ "${PORTAL_DEV_SCHEME}" == "https" ]]; then
      captions_env+=("NODE_EXTRA_CA_CERTS=${NODE_EXTRA_CA_CERTS:-${PORTAL_HTTPS_CERT}}")
    fi

    env "${captions_env[@]}" node scripts/captions-server.mjs >"${CAPTIONS_LOG_FILE}" 2>&1 &
    printf '%s\n' "$!" >"${CAPTIONS_PID_FILE}"
  )
}

start_notes_worker() {
  mkdir -p "${PORTAL_DIR}/.next" "${ROOT_DIR}/infra/recordings"

  local tracked_pid=""

  if [[ -f "${WORKER_PID_FILE}" ]]; then
    local candidate_pid
    candidate_pid="$(tr -d '\r\n' <"${WORKER_PID_FILE}")"

    if [[ -n "${candidate_pid}" ]] && is_project_notes_worker "${candidate_pid}"; then
      tracked_pid="${candidate_pid}"
    else
      rm -f "${WORKER_PID_FILE}"
    fi
  fi

  stop_orphan_notes_workers "${tracked_pid}"

  if [[ -n "${tracked_pid}" ]]; then
    printf 'Notes worker already running: %s\n' "${tracked_pid}"
    return 0
  fi

  local -a worker_env=(
    "AI_JOB_RUNNER_SECRET=${AI_JOB_RUNNER_SECRET:-${CAPTIONS_FINALIZE_SECRET}}"
    "CAPTIONS_FINALIZE_SECRET=${CAPTIONS_FINALIZE_SECRET}"
    "CAPTIONS_PORTAL_INTERNAL_URL=${PORTAL_ORIGIN}"
    "DATABASE_URL=${DATABASE_URL:-postgresql://openmeet:openmeet@127.0.0.1:5433/openmeet?schema=public}"
    "JIBRI_RECORDINGS_DIR=${JIBRI_RECORDINGS_DIR:-${ROOT_DIR}/infra/recordings}"
    "JIBRI_FFMPEG_IMAGE=${JIBRI_FFMPEG_IMAGE:-jitsi/jibri:stable-11031}"
    "S3_ENDPOINT=${S3_ENDPOINT:-http://127.0.0.1:9100}"
    "S3_ACCESS_KEY_ID=${S3_ACCESS_KEY_ID:-openmeet}"
    "S3_SECRET_ACCESS_KEY=${S3_SECRET_ACCESS_KEY:-openmeet-recordings-local}"
    "S3_BUCKET=${S3_BUCKET:-recordings}"
    "S3_REGION=${S3_REGION:-us-east-1}"
  )

  if [[ "${PORTAL_DEV_SCHEME}" == "https" ]]; then
    worker_env+=("NODE_EXTRA_CA_CERTS=${NODE_EXTRA_CA_CERTS:-${PORTAL_HTTPS_CERT}}")
  fi
  local -a optional_env=(
    AI_FFMPEG_TIMEOUT_MS
    AI_WORK_DIR
    AWS_ACCESS_KEY_ID
    AWS_REGION
    AWS_SECRET_ACCESS_KEY
    AWS_SESSION_TOKEN
    BEDROCK_MAX_TOKENS
    BEDROCK_MODEL_ID
    GROQ_API_KEY
    GROQ_BASE_URL
    GROQ_MODEL
    MEETING_NOTES_PROVIDER
    SAUTECH_ASR_API_KEY
    SAUTECH_ASR_ENDPOINT
    SAUTECH_ASR_LANGUAGE
    SAUTECH_ASR_MODEL
    SAUTECH_ASR_ORIGIN
    SAUTECH_ASR_PATH
    SAUTECH_ASR_TIMEOUT_MS
    SAUTECH_DIARIZATION_MODEL
    SAUTECH_DIA_MODEL
    SAUTECH_ITN_MODEL
    SAUTECH_REDACT_MODEL
    SAUTECH_SOCKET_PATH
    SAUTECH_API_KEY
    SAUTECH_ENDPOINT
    WORKER_POLL_INTERVAL_MS
    WORKER_STABLE_FILE_MS
  )

  for key in "${optional_env[@]}"; do
    local value="${!key-}"

    if [[ -n "${value}" ]]; then
      worker_env+=("${key}=${value}")
    fi
  done

  printf 'Starting notes worker: %s\n' "${WORKER_LOG_FILE}"
  (
    cd "${PORTAL_DIR}"
    env "${worker_env[@]}" node scripts/worker.mjs >"${WORKER_LOG_FILE}" 2>&1 &
    printf '%s\n' "$!" >"${WORKER_PID_FILE}"
  )
}

require_file "${JITSI_ENV}"
require_file "${JITSI_DIR}/docker-compose.yml"
require_file "${PORTAL_DIR}/docker-compose.yml"

"${ROOT_DIR}/docker/jitsi-legacy/scripts/apply-web-overrides.sh"

# Keep Jitsi's public origin and JVB media advertise IP in sync with the
# configured LAN IP. A stale IP here breaks video for remote devices.
if [[ -n "${LAN_IP}" ]]; then
  sed_inplace "s|^PUBLIC_URL=.*|PUBLIC_URL=https://${LAN_IP}:8443|" "${JITSI_ENV}" || true
  # On Docker Desktop the LAN IP is the media address. Under Colima the container
  # ports bind inside the VM, so the browser must be given the VM's own address
  # (colima start --network-address) or ICE never completes. Allow an override.
  JVB_ADVERTISE="${OPENMEET_JVB_ADVERTISE_IPS:-${LAN_IP},127.0.0.1}"
  sed_inplace "s|^JVB_ADVERTISE_IPS=.*|JVB_ADVERTISE_IPS=${JVB_ADVERTISE}|" "${JITSI_ENV}" || true
  printf 'Synced Jitsi PUBLIC_URL to %s, JVB_ADVERTISE_IPS to %s\n' "${LAN_IP}" "${JVB_ADVERTISE}"
fi

if [[ -f "${JITSI_DIR}/whiteboard.yml" ]]; then
  # Let web nginx proxy /socket.io/ to the collab server on Jitsi's normal
  # browser origin and certificate only when the local backend is available.
  if grep -q '^#WHITEBOARD_COLLAB_SERVER_URL_BASE=' "${JITSI_ENV}"; then
    sed_inplace \
      's|^#WHITEBOARD_COLLAB_SERVER_URL_BASE=.*|WHITEBOARD_COLLAB_SERVER_URL_BASE=http://whiteboard.meet.jitsi|' \
      "${JITSI_ENV}" || true
  elif ! grep -q '^WHITEBOARD_COLLAB_SERVER_URL_BASE=' "${JITSI_ENV}"; then
    printf '\nWHITEBOARD_COLLAB_SERVER_URL_BASE=http://whiteboard.meet.jitsi\n' >>"${JITSI_ENV}"
  fi

  docker compose \
    --env-file "${JITSI_ENV}" \
    -f "${JITSI_DIR}/docker-compose.yml" \
    -f "${JITSI_DIR}/whiteboard.yml" \
    up -d --remove-orphans web prosody jicofo jvb whiteboard
else
  # A prior run may have enabled this in the gitignored .env. Keep the web
  # config off when its matching backend overlay is no longer available.
  if grep -q '^WHITEBOARD_COLLAB_SERVER_URL_BASE=' "${JITSI_ENV}"; then
    sed_inplace \
      's|^WHITEBOARD_COLLAB_SERVER_URL_BASE=|#WHITEBOARD_COLLAB_SERVER_URL_BASE=|' \
      "${JITSI_ENV}" || true
  fi

  docker compose \
    --env-file "${JITSI_ENV}" \
    -f "${JITSI_DIR}/docker-compose.yml" \
    up -d --remove-orphans web prosody jicofo jvb
fi

if [[ -f "${JITSI_DIR}/jibri.yml" ]]; then
  if [[ -f "${JITSI_DIR}/whiteboard.yml" ]]; then
    docker compose \
      --env-file "${JITSI_ENV}" \
      -f "${JITSI_DIR}/docker-compose.yml" \
      -f "${JITSI_DIR}/whiteboard.yml" \
      -f "${JITSI_DIR}/jibri.yml" \
      up -d --remove-orphans jibri
  else
    docker compose \
      --env-file "${JITSI_ENV}" \
      -f "${JITSI_DIR}/docker-compose.yml" \
      -f "${JITSI_DIR}/jibri.yml" \
      up -d --remove-orphans jibri
  fi
fi

docker compose \
  -f "${PORTAL_DIR}/docker-compose.yml" \
  up -d postgres minio mailpit

wait_for_postgres

(
  cd "${PORTAL_DIR}"
  npm exec prisma migrate deploy
)

case "${OPENMEET_SEED_DEMO:-0}" in
  1|true|TRUE|yes|YES)
    printf 'Seeding create-only demo fixtures because OPENMEET_SEED_DEMO is enabled.\n'
    node "${PORTAL_DIR}/scripts/seed-demo.mjs"
    ;;
  *)
    printf 'Skipping demo fixtures (set OPENMEET_SEED_DEMO=1 to opt in).\n'
    ;;
esac

start_portal_dev
start_captions_server
start_notes_worker

wait_for_url "Jitsi" "https://localhost:8443" -k
wait_for_url "Mailpit" "http://localhost:8025"
wait_for_url "MinIO console" "http://localhost:9001"

printf '\nOpenMeet demo stack is ready.\n'
printf 'Portal: %s\n' "${PORTAL_ORIGIN}"
printf 'Captions relay: %s\n' "${CAPTIONS_WS_URL}"
printf 'Jitsi: %s\n' "${JITSI_ORIGIN}"
printf 'Mailpit: http://localhost:8025\n'
printf 'MinIO console: http://localhost:9001\n'
printf 'Portal dev log: %s\n' "${LOG_FILE}"
printf 'Captions relay log: %s\n' "${CAPTIONS_LOG_FILE}"
printf 'Notes worker log: %s\n' "${WORKER_LOG_FILE}"
