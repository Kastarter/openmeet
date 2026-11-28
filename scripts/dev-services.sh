#!/usr/bin/env bash
# Start, stop, or check the local backing services for development:
#   - Postgres     (apps/web/docker-compose.yml, service "postgres", :5433)
#   - Rocket.Chat  (docker/messaging/compose.yml, :3100)
#   - LiveKit      (Homebrew livekit-server, or docker/livekit/compose.yml, :7880).
#     It advertises the LAN address it started with; `start` restarts it when
#     the address changed and leaves a watcher that does the same every 10 s
#     (log: livekit-ip-watch.log in the run dir).
#   - Meeting agent (apps/web/scripts/meeting-agent.mjs, control on 127.0.0.1:8791):
#     live captions and translation. Idles unless SPEECH_PROVIDER is set.
#   - Collab server (apps/web/scripts/collab-server.mjs, ws://127.0.0.1:8794):
#     Spaces real-time co-editing (Yjs/Hocuspocus).
#   - Dev speech server (apps/web/scripts/dev-speech-server.py, :8792), only when
#     SPEECH_OPENAI_BASE_URL points at 127.0.0.1:8792 and `uv` is installed
#     (Apple Silicon: mlx-whisper and macOS voices).
#   - SearXNG      (docker/searxng/compose.yml, :8888), only when SEARXNG_URL
#     in apps/web/.env.local points at :8888. Web research for OpenMeet AI.
#   - Call recording (docker/livekit/egress.compose.yml: Redis :6380 + LiveKit
#     Egress), only with OPENMEET_EGRESS=1. LiveKit then starts with Redis.
#     Without it, set RECORDING_MODE=browser in .env.local to record in the
#     host's browser instead.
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
LIVEKIT_NODE_IP_FILE="${RUN_DIR}/livekit.node-ip"
LIVEKIT_WATCH_PID_FILE="${RUN_DIR}/livekit-ip-watch.pid"
LIVEKIT_WATCH_LOG_FILE="${RUN_DIR}/livekit-ip-watch.log"
AGENT_PID_FILE="${RUN_DIR}/meeting-agent.pid"
AGENT_LOG_FILE="${RUN_DIR}/meeting-agent.log"
COLLAB_PID_FILE="${RUN_DIR}/collab-server.pid"
COLLAB_LOG_FILE="${RUN_DIR}/collab-server.log"
SPEECH_PID_FILE="${RUN_DIR}/dev-speech.pid"
SPEECH_LOG_FILE="${RUN_DIR}/dev-speech.log"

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

lan_ip() {
  ( (ipconfig getifaddr en0 || ipconfig getifaddr en1 || hostname -I 2>/dev/null | awk '{print $1}') 2>/dev/null | head -n1 ) || true
}

# LiveKit advertises the LAN address it started with. After the Mac changes
# network, ICE fails for every new connection until it restarts. Prints the
# old and new address and succeeds when that has happened.
livekit_ip_stale() {
  [[ -z "${OPENMEET_LIVEKIT_NODE_IP:-}" ]] || return 1
  local advertised current
  if [[ -f "${LIVEKIT_NODE_IP_FILE}" ]]; then
    advertised="$(tr -d '\r\n' <"${LIVEKIT_NODE_IP_FILE}")"
  else
    # Started by hand or by an older script: read it from the process.
    advertised="$(ps -ax -o command= | sed -n -E 's/^livekit-server --config .*docker\/livekit\/livekit\.yaml.*--node-ip ([0-9.]+).*/\1/p' | head -n1)"
  fi
  [[ -n "${advertised}" ]] || return 1
  current="$(lan_ip)"
  [[ -n "${current}" && "${advertised}" != "${current}" ]] || return 1
  curl -fsS --max-time 2 http://localhost:7880 >/dev/null 2>&1 || return 1
  printf '%s %s' "${advertised}" "${current}"
}

restart_livekit_if_stale() {
  local ips
  ips="$(livekit_ip_stale)" || return 0
  printf 'LiveKit advertises %s but this machine is now on %s; restarting LiveKit (open calls drop once).\n' ${ips}
  stop_livekit
  start_livekit
}

# Background loop started by `start`: restarts LiveKit when the LAN address changes.
watch_livekit_ip() {
  while sleep 10; do
    if ips="$(livekit_ip_stale)"; then
      printf '%s LAN address changed (%s -> %s); restarting LiveKit\n' "$(date '+%F %T')" ${ips}
      stop_livekit
      start_livekit || true
    fi
  done
}

start_livekit_ip_watch() {
  use_livekit_binary || return 0
  if pid_alive "${LIVEKIT_WATCH_PID_FILE}"; then return 0; fi
  nohup bash "${BASH_SOURCE[0]}" watch-livekit-ip >>"${LIVEKIT_WATCH_LOG_FILE}" 2>&1 &
  printf '%s\n' "$!" >"${LIVEKIT_WATCH_PID_FILE}"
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
    # Chrome never gathers loopback ICE candidates, so a media address of
    # 127.0.0.1 fails in a real browser (headless e2e hides this). Advertise
    # the machine's LAN address for media and bind only loopback plus that
    # address. Override with OPENMEET_LIVEKIT_NODE_IP.
    local node_ip="${OPENMEET_LIVEKIT_NODE_IP:-}"
    if [[ -z "${node_ip}" ]]; then
      node_ip="$(lan_ip)"
    fi
    local bind_args=(--bind 127.0.0.1)
    if [[ -n "${node_ip}" && "${node_ip}" != "127.0.0.1" ]]; then
      bind_args+=(--bind "${node_ip}")
    else
      node_ip="127.0.0.1"
      printf 'No LAN address found; LiveKit media will only work in headless browsers.\n' >&2
    fi
    local redis_args=()
    if egress_enabled; then
      start_egress
      redis_args=(--redis-host 127.0.0.1:6380)
    fi
    LIVEKIT_KEYS="${keys}" nohup livekit-server --config "${LIVEKIT_DIR}/livekit.yaml" \
      "${bind_args[@]}" --node-ip "${node_ip}" "${redis_args[@]+"${redis_args[@]}"}" \
      >"${LIVEKIT_LOG_FILE}" 2>&1 &
    printf '%s\n' "$!" >"${LIVEKIT_PID_FILE}"
    printf '%s\n' "${node_ip}" >"${LIVEKIT_NODE_IP_FILE}"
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

# --- Call recording (LiveKit Egress, opt-in) ----------------------------------

egress_enabled() {
  [[ "${OPENMEET_EGRESS:-0}" == "1" ]]
}

egress_compose() {
  LIVEKIT_KEY="$(env_value "${PORTAL_ENV}" LIVEKIT_API_KEY)" \
    LIVEKIT_SECRET="$(env_value "${PORTAL_ENV}" LIVEKIT_API_SECRET)" \
    docker compose -f "${LIVEKIT_DIR}/egress.compose.yml" "$@"
}

start_egress() {
  egress_compose up -d >/dev/null
  printf 'Egress and Redis started (set LIVEKIT_EGRESS_ENABLED=true in apps/web/.env.local so RECORDING_MODE=auto uses it)\n'
}

stop_egress() {
  LIVEKIT_KEY=unused LIVEKIT_SECRET=unused \
    docker compose -f "${LIVEKIT_DIR}/egress.compose.yml" down >/dev/null 2>&1 || true
}

stop_livekit() {
  local pid
  if pid="$(livekit_running_pid)"; then
    printf 'Stopping LiveKit (pid %s)\n' "${pid}"
    kill "${pid}" || true
    rm -f "${LIVEKIT_PID_FILE}"
  fi
  rm -f "${LIVEKIT_NODE_IP_FILE}"
  # A livekit-server started by hand with this repo's config has no pid file.
  if pkill -f "livekit-server --config .*docker/livekit/livekit.yaml" >/dev/null 2>&1; then
    printf 'Stopped an untracked livekit-server using docker/livekit/livekit.yaml\n'
  fi
  # Harmless when the compose project was never started.
  LIVEKIT_KEYS="unused: unused" docker compose -f "${LIVEKIT_DIR}/compose.yml" down >/dev/null 2>&1 || true
}

# --- Meeting agent and dev speech server --------------------------------------

pid_alive() {
  [[ -f "$1" ]] || return 1
  local pid
  pid="$(tr -d '\r\n' <"$1")"
  [[ -n "${pid}" ]] && kill -0 "${pid}" >/dev/null 2>&1
}

start_dev_speech() {
  [[ "$(env_value "${PORTAL_ENV}" SPEECH_OPENAI_BASE_URL)" == http://127.0.0.1:8792* ]] || return 0
  if pid_alive "${SPEECH_PID_FILE}" || curl -fsS --max-time 2 http://127.0.0.1:8792/health >/dev/null 2>&1; then
    printf 'Dev speech server already running\n'
    return 0
  fi
  if ! command -v uv >/dev/null 2>&1; then
    printf 'Skipping the dev speech server: install uv (https://docs.astral.sh/uv/).\n' >&2
    return 0
  fi
  (cd "${PORTAL_DIR}" && nohup uv run scripts/dev-speech-server.py >"${SPEECH_LOG_FILE}" 2>&1 &
    printf '%s\n' "$!" >"${SPEECH_PID_FILE}")
  printf 'Dev speech server starting (log: %s)\n' "${SPEECH_LOG_FILE}"
}

start_meeting_agent() {
  if pid_alive "${AGENT_PID_FILE}" || curl -fsS --max-time 2 http://127.0.0.1:8791/health >/dev/null 2>&1; then
    printf 'Meeting agent already running\n'
    return 0
  fi
  (cd "${PORTAL_DIR}" && nohup node scripts/meeting-agent.mjs >"${AGENT_LOG_FILE}" 2>&1 &
    printf '%s\n' "$!" >"${AGENT_PID_FILE}")
  printf 'Meeting agent started (log: %s)\n' "${AGENT_LOG_FILE}"
}

start_collab_server() {
  if pid_alive "${COLLAB_PID_FILE}" || curl -fsS --max-time 2 http://127.0.0.1:8794/health >/dev/null 2>&1; then
    printf 'Collab server already running\n'
    return 0
  fi
  (cd "${PORTAL_DIR}" && nohup node scripts/collab-server.mjs >"${COLLAB_LOG_FILE}" 2>&1 &
    printf '%s\n' "$!" >"${COLLAB_PID_FILE}")
  printf 'Collab server started (log: %s)\n' "${COLLAB_LOG_FILE}"
}

stop_pid_file() {
  if pid_alive "$1"; then
    kill "$(tr -d '\r\n' <"$1")" || true
  fi
  rm -f "$1"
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
  local ips
  if ips="$(livekit_ip_stale)"; then
    printf '  %-12s LiveKit advertises %s but this machine is on %s; run %s start\n' "" ${ips} "$0"
  fi
  probe "Agent" "http://127.0.0.1:8791/health"
  probe "Collab" "http://127.0.0.1:8794/health"
  if wants_searxng; then probe "SearXNG" "http://127.0.0.1:8888/healthz"; fi
  probe "Web" "http://localhost:3001/login"
}

# --- SearXNG (web research for OpenMeet AI) ---------------------------------

SEARXNG_COMPOSE="${ROOT_DIR}/docker/searxng/compose.yml"

wants_searxng() {
  [[ "$(env_value "${PORTAL_ENV}" SEARXNG_URL)" == *":8888"* ]]
}

start_searxng() {
  wants_searxng || return 0
  docker compose -f "${SEARXNG_COMPOSE}" up -d
}

stop_searxng() {
  docker compose -f "${SEARXNG_COMPOSE}" stop >/dev/null 2>&1 || true
}

case "${1:-}" in
  start)
    start_postgres
    start_rocketchat
    restart_livekit_if_stale
    start_livekit
    start_livekit_ip_watch
    start_searxng
    start_dev_speech
    start_meeting_agent
    start_collab_server
    status
    ;;
  stop)
    stop_pid_file "${LIVEKIT_WATCH_PID_FILE}"
    stop_pid_file "${AGENT_PID_FILE}"
    stop_pid_file "${COLLAB_PID_FILE}"
    stop_pid_file "${SPEECH_PID_FILE}"
    stop_livekit
    stop_egress
    stop_searxng
    stop_rocketchat
    stop_postgres
    ;;
  status)
    status
    ;;
  watch-livekit-ip)
    watch_livekit_ip
    ;;
  *)
    printf 'Usage: %s start|stop|status\n' "$0" >&2
    exit 2
    ;;
esac
