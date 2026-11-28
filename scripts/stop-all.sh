#!/usr/bin/env bash
set -euo pipefail

# Stops everything scripts/start-all.sh started.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORTAL_DIR="${ROOT_DIR}/apps/web"
PID_FILE="${PORTAL_DIR}/.next/openmeet-dev.pid"
AGENT_PID_FILE="${PORTAL_DIR}/.next/openmeet-meeting-agent.pid"
WORKER_PID_FILE="${PORTAL_DIR}/.next/openmeet-worker.pid"
PORTAL_PORT="${PORTAL_PORT:-3000}"
MEETING_AGENT_PORT="${MEETING_AGENT_PORT:-8791}"
COLLAB_PID_FILE="${PORTAL_DIR}/.next/openmeet-collab-server.pid"
COLLAB_PORT="${COLLAB_PORT:-8794}"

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
      printf 'Leaving %s port %s listener pid %s outside %s (%s)\n' \
        "${label}" "${port}" "${pid}" "${PORTAL_DIR}" "${cwd:-unknown}" >&2
      continue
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
  local pid

  while IFS= read -r pid; do
    if [[ -n "${pid}" ]] && is_project_notes_worker "${pid}"; then
      stop_pid "${pid}" "notes worker orphan"
    fi
  done < <(pgrep -f 'scripts/worker\.mjs' 2>/dev/null || true)
}

stop_portal_dev() {
  if [[ -f "${PID_FILE}" ]]; then
    local pid
    pid="$(cat "${PID_FILE}")"

    stop_pid "${pid}" "portal dev"

    rm -f "${PID_FILE}"
  fi

  stop_portal_listener_on_port "${PORTAL_PORT}" "Portal"
}

stop_meeting_agent() {
  if [[ -f "${AGENT_PID_FILE}" ]]; then
    local pid
    pid="$(cat "${AGENT_PID_FILE}")"

    stop_pid "${pid}" "meeting agent"

    rm -f "${AGENT_PID_FILE}"
  fi

  stop_portal_listener_on_port "${MEETING_AGENT_PORT}" "Meeting agent"
}

stop_collab_server() {
  if [[ -f "${COLLAB_PID_FILE}" ]]; then
    stop_pid "$(cat "${COLLAB_PID_FILE}")" "collab server"
    rm -f "${COLLAB_PID_FILE}"
  fi

  stop_portal_listener_on_port "${COLLAB_PORT}" "Collab server"
}

stop_notes_worker() {
  if [[ -f "${WORKER_PID_FILE}" ]]; then
    local pid
    pid="$(tr -d '\r\n' <"${WORKER_PID_FILE}")"

    if [[ -n "${pid}" ]] && is_project_notes_worker "${pid}"; then
      stop_pid "${pid}" "notes worker"
    fi

    rm -f "${WORKER_PID_FILE}"
  fi

  stop_orphan_notes_workers
}

# Stop the meeting agent first so it can save its last captions while the portal API is still reachable.
stop_meeting_agent
stop_collab_server
stop_notes_worker
stop_portal_dev

# LiveKit started through docker/livekit/compose.yml (a Homebrew binary
# started by scripts/dev-services.sh is stopped by that script).
LIVEKIT_KEYS="unused: unused" docker compose -f "${ROOT_DIR}/docker/livekit/compose.yml" down >/dev/null 2>&1 || true

if [[ -f "${PORTAL_DIR}/docker-compose.yml" ]]; then
  docker compose -f "${PORTAL_DIR}/docker-compose.yml" down
fi

printf 'OpenMeet demo stack stopped.\n'
