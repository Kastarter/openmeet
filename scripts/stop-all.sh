#!/usr/bin/env bash
set -euo pipefail

# Stops everything scripts/start-all.sh started.
#
# TODO(livekit): the Jitsi teardown below is legacy and goes away with the
# move to LiveKit.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORTAL_DIR="${ROOT_DIR}/apps/web"
JITSI_DIR="${OPENMEET_JITSI_DIR:-${ROOT_DIR}/infra/docker-jitsi-meet}"
JITSI_ENV="${JITSI_DIR}/.env"
PID_FILE="${PORTAL_DIR}/.next/openmeet-dev.pid"
CAPTIONS_PID_FILE="${PORTAL_DIR}/.next/openmeet-captions.pid"
WORKER_PID_FILE="${PORTAL_DIR}/.next/openmeet-worker.pid"
PORTAL_PORT="${PORTAL_PORT:-3000}"
CAPTIONS_WS_PORT="${CAPTIONS_WS_PORT:-8790}"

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

stop_captions_server() {
  if [[ -f "${CAPTIONS_PID_FILE}" ]]; then
    local pid
    pid="$(cat "${CAPTIONS_PID_FILE}")"

    stop_pid "${pid}" "captions relay"

    rm -f "${CAPTIONS_PID_FILE}"
  fi

  stop_portal_listener_on_port "${CAPTIONS_WS_PORT}" "Captions relay"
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

# Let the relay drain and finalize while the portal API is still reachable.
stop_captions_server
stop_notes_worker
stop_portal_dev

if [[ -f "${JITSI_ENV}" && -f "${JITSI_DIR}/jibri.yml" ]]; then
  docker compose \
    --env-file "${JITSI_ENV}" \
    -f "${JITSI_DIR}/docker-compose.yml" \
    -f "${JITSI_DIR}/jibri.yml" \
    stop jibri >/dev/null 2>&1 || true
fi

if [[ -f "${JITSI_ENV}" && -f "${JITSI_DIR}/docker-compose.yml" ]]; then
  if [[ -f "${JITSI_DIR}/whiteboard.yml" ]]; then
    docker compose \
      --env-file "${JITSI_ENV}" \
      -f "${JITSI_DIR}/docker-compose.yml" \
      -f "${JITSI_DIR}/whiteboard.yml" \
      down
  else
    docker compose \
      --env-file "${JITSI_ENV}" \
      -f "${JITSI_DIR}/docker-compose.yml" \
      down
  fi
fi

if [[ -f "${PORTAL_DIR}/docker-compose.yml" ]]; then
  docker compose -f "${PORTAL_DIR}/docker-compose.yml" down
fi

printf 'OpenMeet demo stack stopped.\n'
