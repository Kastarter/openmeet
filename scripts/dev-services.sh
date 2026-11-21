#!/usr/bin/env bash
# Start, stop, or check the local backing services for development:
#   - Postgres     (apps/web/docker-compose.yml, service "postgres", :5433)
#   - Rocket.Chat  (docker/messaging/compose.yml, :3100)
#   - LiveKit      (Homebrew livekit-server, or docker/livekit/compose.yml, :7880)
#
# Usage: scripts/dev-services.sh start|stop|status
#
# Secrets come from gitignored files and are never printed:
#   - docker/messaging/.env   (copy from .env.example on first run)
#   - apps/web/.env.local     (LIVEKIT_API_KEY / LIVEKIT_API_SECRET)
#
# The web app itself is not started here. Run it with:
#   cd apps/web && npx next dev -p 3001

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORTAL_DIR="${ROOT_DIR}/apps/web"
PORTAL_ENV="${PORTAL_DIR}/.env.local"
MESSAGING_DIR="${ROOT_DIR}/docker/messaging"
LIVEKIT_DIR="${ROOT_DIR}/docker/livekit"
RUN_DIR="${OPENMEET_RUN_DIR:-${TMPDIR:-/tmp}/openmeet-dev}"
LIVEKIT_PID_FILE="${RUN_DIR}/livekit.pid"
LIVEKIT_LOG_FILE="${RUN_DIR}/livekit.log"

mkdir -p "${RUN_DIR}"

env_value() {
  # env_value FILE KEY: print KEY's value from a dotenv file (quotes stripped).
  [[ -f "$1" ]] || return 0
  sed -n -E "s/^$2=\"?([^\"]*)\"?$/\1/p" "$1" | tail -1
}

livekit_keys() {
  local key secret
  key="$(env_value "${PORTAL_ENV}" LIVEKIT_API_KEY)"
  secret="$(env_value "${PORTAL_ENV}" LIVEKIT_API_SECRET)"

  if [[ -z "${key}" || -z "${secret}" ]]; then
    printf 'Set LIVEKIT_API_KEY and LIVEKIT_API_SECRET in %s first.\n' "${PORTAL_ENV}" >&2
    printf 'Generate a pair with: livekit-server generate-keys\n' >&2
    return 1
  fi

  printf '%s: %s' "${key}" "${secret}"
}

use_livekit_binary() {
  [[ "${OPENMEET_LIVEKIT_DOCKER:-0}" != "1" ]] && command -v livekit-server >/dev/null 2>&1
}

# --- Postgres ---------------------------------------------------------------

start_postgres() {
  docker compose -f "${PORTAL_DIR}/docker-compose.yml" up -d postgres
}

stop_postgres() {
  docker compose -f "${PORTAL_DIR}/docker-compose.yml" stop postgres
}

# --- Rocket.Chat ------------------------------------------------------------

start_rocketchat() {
  if [[ ! -f "${MESSAGING_DIR}/.env" ]]; then
    printf 'Creating %s with generated secrets\n' "${MESSAGING_DIR}/.env"
    local pass token
    pass="$(openssl rand -hex 24)"
    token="$(openssl rand -hex 32)"
    (
      umask 077
      sed -e "s|^ROCKETCHAT_ADMIN_PASS=.*|ROCKETCHAT_ADMIN_PASS=${pass}|" \
        -e "s|^ROCKETCHAT_CREATE_TOKEN_SECRET=.*|ROCKETCHAT_CREATE_TOKEN_SECRET=${token}|" \
        "${MESSAGING_DIR}/.env.example" >"${MESSAGING_DIR}/.env"
    )
    printf 'Copy ROCKETCHAT_ADMIN_PASS and ROCKETCHAT_CREATE_TOKEN_SECRET from it into %s.\n' "${PORTAL_ENV}"
  fi

  docker compose --env-file "${MESSAGING_DIR}/.env" -f "${MESSAGING_DIR}/compose.yml" \
    up -d --wait --wait-timeout 400
}

stop_rocketchat() {
  [[ -f "${MESSAGING_DIR}/.env" ]] || return 0
  docker compose --env-file "${MESSAGING_DIR}/.env" -f "${MESSAGING_DIR}/compose.yml" stop
}

# --- LiveKit ----------------------------------------------------------------

livekit_running_pid() {
  [[ -f "${LIVEKIT_PID_FILE}" ]] || return 1
  local pid
  pid="$(tr -d '\r\n' <"${LIVEKIT_PID_FILE}")"
  [[ -n "${pid}" ]] && kill -0 "${pid}" >/dev/null 2>&1 && printf '%s' "${pid}"
}

start_livekit() {
  local keys
  keys="$(livekit_keys)"

  if use_livekit_binary; then
    if livekit_running_pid >/dev/null; then
      printf 'LiveKit already running (pid %s)\n' "$(livekit_running_pid)"
      return 0
    fi
    if curl -fsS --max-time 2 http://localhost:7880 >/dev/null 2>&1; then
      printf 'Something already answers on :7880; leaving it alone.\n'
      return 0
    fi
    # Loopback only: the dev server should not be reachable from the LAN.
    LIVEKIT_KEYS="${keys}" nohup livekit-server --config "${LIVEKIT_DIR}/livekit.yaml" \
      --bind 127.0.0.1 --node-ip 127.0.0.1 \
      >"${LIVEKIT_LOG_FILE}" 2>&1 &
    printf '%s\n' "$!" >"${LIVEKIT_PID_FILE}"
  else
    LIVEKIT_KEYS="${keys}" docker compose -f "${LIVEKIT_DIR}/compose.yml" up -d
  fi

  for _ in $(seq 1 30); do
    if curl -fsS --max-time 2 http://localhost:7880 >/dev/null 2>&1; then
      printf 'LiveKit ready: ws://localhost:7880\n'
      return 0
    fi
    sleep 1
  done

  printf 'LiveKit did not answer on :7880 (log: %s)\n' "${LIVEKIT_LOG_FILE}" >&2
  return 1
}

stop_livekit() {
  local pid
  if pid="$(livekit_running_pid)"; then
    printf 'Stopping LiveKit (pid %s)\n' "${pid}"
    kill "${pid}" || true
    rm -f "${LIVEKIT_PID_FILE}"
  fi
  # A livekit-server started by hand with this repo's config has no pid file.
  if pkill -f "livekit-server --config .*docker/livekit/livekit.yaml" >/dev/null 2>&1; then
    printf 'Stopped an untracked livekit-server using docker/livekit/livekit.yaml\n'
  fi
  # Harmless when the compose project was never started.
  LIVEKIT_KEYS="unused: unused" docker compose -f "${LIVEKIT_DIR}/compose.yml" down >/dev/null 2>&1 || true
}

# --- Status -----------------------------------------------------------------

probe() {
  # probe LABEL URL
  local code
  code="$(curl -s -o /dev/null --max-time 3 -w '%{http_code}' "$2" || true)"
  if [[ "${code}" =~ ^[23] ]]; then
    printf '  %-12s up    %s\n' "$1" "$2"
  else
    printf '  %-12s down  %s\n' "$1" "$2"
  fi
}

status() {
  printf 'OpenMeet dev services:\n'
  if docker exec openmeet-portal-postgres pg_isready -q >/dev/null 2>&1; then
    printf '  %-12s up    localhost:5433\n' "Postgres"
  else
    printf '  %-12s down  localhost:5433\n' "Postgres"
  fi
  probe "Rocket.Chat" "http://127.0.0.1:3100/api/info"
  probe "LiveKit" "http://localhost:7880"
  probe "Web" "http://localhost:3001/login"
}

case "${1:-}" in
  start)
    start_postgres
    start_rocketchat
    start_livekit
    status
    ;;
  stop)
    stop_livekit
    stop_rocketchat
    stop_postgres
    ;;
  status)
    status
    ;;
  *)
    printf 'Usage: %s start|stop|status\n' "$0" >&2
    exit 2
    ;;
esac
