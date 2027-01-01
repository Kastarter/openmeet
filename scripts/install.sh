#!/usr/bin/env bash
# OpenMeet one-line installer for a single Linux host (or a Mac for testing).
#
#   curl -fsSL https://raw.githubusercontent.com/Kastarter/openmeet/main/scripts/install.sh \
#     | bash -s -- --domain meet.example.com --email admin@example.com
#
# What it does:
#   1. Checks Docker and Docker Compose v2.
#   2. Creates the install directory (default /opt/openmeet, or ~/openmeet
#      without root) with docker-compose.yml, Caddyfile and .env.
#   3. Generates strong random secrets on the first run. Re-runs keep them.
#   4. Pulls (or with --build, builds) the images and starts the stack.
#      Database migrations run on every start.
#   5. Prints the URL and first steps for the configured sign-in method.
#
# Options:
#   --domain NAME       Public domain (asked for when missing).
#   --email ADDRESS     Admin email for certificates (asked for when missing).
#   --dir PATH          Install directory.
#   --version TAG       Image tag (default: main; a release such as 0.2.0 once
#                       one is tagged, or latest for the newest release).
#   --upgrade           Refresh compose files, pull new images, restart.
#   --build PATH        Build images from an OpenMeet checkout instead of pulling.
#   --set KEY=VALUE     Write KEY=VALUE into .env (repeatable).
#   --with-recording    Run server-side call recording (LiveKit Egress and
#                       Redis, compose profile "recording"). Needs 2-4 CPU
#                       cores per recording; test it on the real server.
#                       Without it the host's browser records. Same as
#                       --set LIVEKIT_EGRESS_ENABLED=true; =false turns it off.
#   --project NAME      Docker Compose project name (default: openmeet).
#   --http-port N       Host port for HTTP (default 80).
#   --https-port N      Host port for HTTPS (default 443).
#   --no-start          Write files only.
#   -y, --yes           Never prompt; fail if a required value is missing.

set -euo pipefail

REPO_RAW="${OPENMEET_REPO_RAW:-https://raw.githubusercontent.com/Kastarter/openmeet}"
REF="${OPENMEET_REF:-main}"

DOMAIN=""
EMAIL=""
INSTALL_DIR=""
VERSION=""
UPGRADE=0
BUILD_SRC=""
PROJECT=""
HTTP_PORT=""
HTTPS_PORT=""
START=1
ASSUME_YES=0
WITH_RECORDING=0
EXTRA_SETTINGS=()

bold() { printf '\033[1m%s\033[0m\n' "$*"; }
info() { printf '  %s\n' "$*"; }
warn() { printf '\033[33mwarning:\033[0m %s\n' "$*" >&2; }
die() { printf '\033[31merror:\033[0m %s\n' "$*" >&2; exit 1; }

usage() { sed -n '2,34p' "$0" 2>/dev/null | sed 's/^# \{0,1\}//'; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain) DOMAIN="${2:?--domain needs a value}"; shift 2 ;;
    --email) EMAIL="${2:?--email needs a value}"; shift 2 ;;
    --dir) INSTALL_DIR="${2:?--dir needs a value}"; shift 2 ;;
    --version) VERSION="${2:?--version needs a value}"; shift 2 ;;
    --upgrade) UPGRADE=1; shift ;;
    --build) BUILD_SRC="${2:?--build needs a path}"; shift 2 ;;
    --set) EXTRA_SETTINGS+=("${2:?--set needs KEY=VALUE}"); shift 2 ;;
    --with-recording) WITH_RECORDING=1; shift ;;
    --project) PROJECT="${2:?--project needs a value}"; shift 2 ;;
    --http-port) HTTP_PORT="${2:?--http-port needs a value}"; shift 2 ;;
    --https-port) HTTPS_PORT="${2:?--https-port needs a value}"; shift 2 ;;
    --no-start) START=0; shift ;;
    -y|--yes) ASSUME_YES=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) die "unknown option: $1 (see --help)" ;;
  esac
done

# --- Prerequisites ---------------------------------------------------------

bold "OpenMeet installer"

command -v docker >/dev/null 2>&1 || die "Docker is not installed. Install it with: curl -fsSL https://get.docker.com | sh"
docker info >/dev/null 2>&1 || die "Docker is installed but not running, or this user cannot reach it. Start Docker, or run with sudo."
docker compose version >/dev/null 2>&1 || die "Docker Compose v2 is missing. Install the docker-compose-plugin package."

compose_version="$(docker compose version --short 2>/dev/null | sed 's/^v//')"
case "${compose_version}" in
  1.*|2.[0-9].*|2.1[0-9].*|2.2[0-3].*) die "Docker Compose ${compose_version} is too old. Version 2.24 or newer is required." ;;
esac

if [[ -z "${INSTALL_DIR}" ]]; then
  if [[ "$(id -u)" -eq 0 ]]; then INSTALL_DIR=/opt/openmeet; else INSTALL_DIR="${HOME}/openmeet"; fi
fi
mkdir -p "${INSTALL_DIR}"
INSTALL_DIR="$(cd "${INSTALL_DIR}" && pwd)"
ENV_FILE="${INSTALL_DIR}/.env"

# --- .env helpers ------------------------------------------------------------

env_get() {
  [[ -f "${ENV_FILE}" ]] || return 0
  sed -n -E "s/^$1=\"?([^\"]*)\"?$/\1/p" "${ENV_FILE}" | tail -1
}

env_set() {
  local key="$1" value="$2" tmp
  [[ "${key}" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || die "invalid setting name"
  [[ "${value}" != *$'\n'* && "${value}" != *$'\r'* ]] || die "settings must be single-line values"
  touch "${ENV_FILE}"
  tmp="$(mktemp)"
  if grep -q -E "^${key}=" "${ENV_FILE}"; then
    # awk -v processes backslash escapes and can turn a literal into a new setting.
    SETTING_VALUE="${value}" awk -v k="${key}" 'BEGIN { FS = "=" } $1 == k { print k "=" ENVIRON["SETTING_VALUE"]; next } { print }' "${ENV_FILE}" >"${tmp}"
  else
    cat "${ENV_FILE}" >"${tmp}"
    printf '%s=%s\n' "${key}" "${value}" >>"${tmp}"
  fi
  cat "${tmp}" >"${ENV_FILE}"
  rm -f "${tmp}"
}

# Set KEY only when it is missing or empty. Keeps secrets stable across runs.
env_default() {
  [[ -n "$(env_get "$1")" ]] || env_set "$1" "$2"
}

random_hex() {
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex "$1"
  else
    od -An -N"$1" -tx1 /dev/urandom | tr -d ' \n'
  fi
}

random_code() {
  # Human-friendly access code: four groups of four, no ambiguous characters.
  LC_ALL=C tr -dc 'abcdefghjkmnpqrstuvwxyz23456789' </dev/urandom | head -c 16 | sed -E 's/(.{4})/\1-/g; s/-$//'
}

ask() {
  # ask VAR "Prompt": read from the terminal even when the script is piped.
  local __var="$1" prompt="$2" answer=""
  if [[ "${ASSUME_YES}" -eq 1 ]] || ! { : </dev/tty; } 2>/dev/null; then
    die "${prompt%:*} is required. Pass it as an option."
  fi
  while [[ -z "${answer}" ]]; do
    printf '%s ' "${prompt}" >/dev/tty
    IFS= read -r answer </dev/tty || true
  done
  printf -v "${__var}" '%s' "${answer}"
}

# --- Settings ----------------------------------------------------------------

[[ -n "${DOMAIN}" ]] || DOMAIN="$(env_get OPENMEET_DOMAIN)"
[[ -n "${DOMAIN}" ]] || ask DOMAIN "Domain for OpenMeet (for example meet.example.com):"
DOMAIN="${DOMAIN#http://}"; DOMAIN="${DOMAIN#https://}"; DOMAIN="${DOMAIN%%/*}"
[[ "${DOMAIN}" =~ ^[A-Za-z0-9.-]+$ ]] || die "invalid domain: ${DOMAIN}"

[[ -n "${EMAIL}" ]] || EMAIL="$(env_get OPENMEET_ADMIN_EMAIL)"
[[ -n "${EMAIL}" ]] || ask EMAIL "Admin email (certificate notices):"
[[ "${EMAIL}" =~ ^[^@[:space:]]+@[^@[:space:]]+$ ]] || die "invalid email: ${EMAIL}"

first_run=0
[[ -f "${ENV_FILE}" ]] || first_run=1
# Keep the previous settings until preflight succeeds. A failed upgrade should
# leave the next restart using the same credentials and database mode.
previous_settings=""
finish_settings() {
  if [[ -n "${previous_settings}" ]]; then
    if [[ "$1" == restore ]]; then cat "${previous_settings}" >"${ENV_FILE}"; fi
    rm -f "${previous_settings}"
    previous_settings=""
  fi
}
if [[ "${first_run}" -eq 0 && "${START}" -eq 1 ]]; then
  previous_settings="$(mktemp)"
  cat "${ENV_FILE}" >"${previous_settings}"
  trap 'finish_settings restore' EXIT
fi
touch "${ENV_FILE}"
chmod 600 "${ENV_FILE}"

if [[ "${first_run}" -eq 1 ]]; then
  {
    echo "# OpenMeet settings. Generated by scripts/install.sh on $(date -u +%Y-%m-%d)."
    echo "# Keep this file private. Re-running the installer keeps existing values."
    echo "# Optional settings (AI, email, Microsoft sign-in) are listed in"
    echo "# deploy/.env.example; add them here and run: docker compose up -d"
  } >"${ENV_FILE}"
fi

env_set OPENMEET_DOMAIN "${DOMAIN}"
env_set OPENMEET_ADMIN_EMAIL "${EMAIL}"
[[ -n "${PROJECT}" ]] && env_set COMPOSE_PROJECT_NAME "${PROJECT}"
if [[ -n "${VERSION}" && -z "${BUILD_SRC}" ]]; then
  env_set OPENMEET_VERSION "${VERSION}"
  # Switching from a --build install back to the published images.
  if [[ "$(env_get OPENMEET_WEB_IMAGE)" == openmeet-web ]]; then env_set OPENMEET_WEB_IMAGE ""; fi
  if [[ "$(env_get OPENMEET_WORKER_IMAGE)" == openmeet-worker ]]; then env_set OPENMEET_WORKER_IMAGE ""; fi
fi
# Images are published as :main on every push to main and as :latest only
# for v* release tags, so main is the default until a release exists.
env_default OPENMEET_VERSION main
[[ -n "${HTTP_PORT}" ]] && env_set HTTP_PORT "${HTTP_PORT}"
[[ -n "${HTTPS_PORT}" ]] && env_set HTTPS_PORT "${HTTPS_PORT}"

env_default POSTGRES_PASSWORD "$(random_hex 24)"
env_default OPENMEET_SESSION_SECRET "$(random_hex 32)"
env_default BETTER_AUTH_SECRET "$(random_hex 32)"
env_default OPENMEET_ACCESS_CODE "$(random_code)"
env_default LIVEKIT_API_KEY "API$(random_hex 6)"
env_default LIVEKIT_API_SECRET "$(random_hex 32)"
env_default ROCKETCHAT_ADMIN_PASS "$(random_hex 24)"
env_default ROCKETCHAT_CREATE_TOKEN_SECRET "$(random_hex 32)"
env_default S3_SECRET_ACCESS_KEY "$(random_hex 24)"
env_default AI_JOB_RUNNER_SECRET "$(random_hex 32)"
env_default CAPTIONS_FINALIZE_SECRET "$(random_hex 32)"
env_default RECORDINGS_INGEST_SECRET "$(random_hex 32)"
env_default SEARXNG_SECRET "$(random_hex 32)"
env_default OPENMEET_MESSAGING_PILOT 1
env_default OPENMEET_AGENTS_ACCESS_CODE 1
env_default OPENMEET_DEV_LOGIN 0
env_default OPENMEET_MULTI_TENANT 0
env_default OPENMEET_EMAIL_OTP 0

# Local test installs: Caddy's internal CA, and LiveKit advertises loopback.
if [[ "${DOMAIN}" == "localhost" || "${DOMAIN}" == *.localhost ]]; then
  env_default LIVEKIT_USE_EXTERNAL_IP false
  env_default LIVEKIT_NODE_IP 127.0.0.1
fi

https_port="$(env_get HTTPS_PORT)"
# Browsers reach the app, LiveKit and the collab server on the HTTPS port.
# The compose defaults assume 443, so any other port needs all three URLs.
if [[ -n "${https_port}" && "${https_port}" != "443" ]]; then
  env_set OPENMEET_PUBLIC_URL "https://${DOMAIN}:${https_port}"
  env_set OPENMEET_LIVEKIT_PUBLIC_URL "wss://${DOMAIN}:${https_port}/livekit"
  env_set OPENMEET_COLLAB_PUBLIC_URL "wss://${DOMAIN}:${https_port}/collab/"
else
  # Back on 443: drop the port URLs an earlier run wrote (not hand-set ones).
  for key in OPENMEET_PUBLIC_URL OPENMEET_LIVEKIT_PUBLIC_URL OPENMEET_COLLAB_PUBLIC_URL; do
    if [[ "$(env_get "${key}")" =~ ://${DOMAIN//./\\.}:[0-9]+(/|$) ]]; then env_set "${key}" ""; fi
  done
fi

for setting in "${EXTRA_SETTINGS[@]+"${EXTRA_SETTINGS[@]}"}"; do
  [[ "${setting}" == *=* ]] || die "--set expects KEY=VALUE, got: ${setting}"
  env_set "${setting%%=*}" "${setting#*=}"
done

# A one-way activation must come from this installation's .env, never an
# unrelated shell setting taking precedence during Compose interpolation.
OPENMEET_MULTI_TENANT="$(env_get OPENMEET_MULTI_TENANT)"
case "${OPENMEET_MULTI_TENANT}" in
  0|1) export OPENMEET_MULTI_TENANT ;;
  *) die "OPENMEET_MULTI_TENANT must be 0 or 1" ;;
esac

# --- Server-side recording (LiveKit Egress, opt-in) ------------------------------
# LIVEKIT_EGRESS_ENABLED is the switch. It keeps three things in step: the
# "recording" compose profile (egress + redis), LiveKit's Redis address, and
# the app's RECORDING_MODE=auto choice (Egress, else the host's browser).

set_profile() {
  # set_profile NAME on|off: add or remove NAME in COMPOSE_PROFILES.
  local name="$1" state="$2" current profile updated=""
  current="$(env_get COMPOSE_PROFILES | tr -d ' ')"
  local IFS=','
  for profile in ${current}; do
    [[ -z "${profile}" || "${profile}" == "${name}" ]] && continue
    updated="${updated:+${updated},}${profile}"
  done
  [[ "${state}" == on ]] && updated="${updated:+${updated},}${name}"
  [[ "${updated}" == "${current}" ]] || env_set COMPOSE_PROFILES "${updated}"
}

[[ "${WITH_RECORDING}" -eq 1 ]] && env_set LIVEKIT_EGRESS_ENABLED true
egress_setting="$(env_get LIVEKIT_EGRESS_ENABLED | tr '[:upper:]' '[:lower:]' | tr -d ' ')"
# An older install that turned the profile on by hand keeps it.
if [[ -z "${egress_setting}" && ",$(env_get COMPOSE_PROFILES | tr -d ' ')," == *,recording,* ]]; then
  egress_setting=true
  env_set LIVEKIT_EGRESS_ENABLED true
fi
case "${egress_setting}" in
  true|1|yes|on)
    RECORDING_ON=1
    set_profile recording on
    env_set LIVEKIT_REDIS_ADDRESS redis:6379
    ;;
  *)
    RECORDING_ON=0
    set_profile recording off
    [[ -z "$(env_get LIVEKIT_REDIS_ADDRESS)" ]] || env_set LIVEKIT_REDIS_ADDRESS ""
    ;;
esac

# --- Compose files -----------------------------------------------------------

script_dir=""
if [[ -n "${BASH_SOURCE[0]:-}" && -f "${BASH_SOURCE[0]}" ]]; then
  script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi
local_deploy=""
if [[ -n "${BUILD_SRC}" ]]; then
  local_deploy="$(cd "${BUILD_SRC}" && pwd)/deploy"
elif [[ -n "${script_dir}" && -f "${script_dir}/../deploy/docker-compose.yml" ]]; then
  local_deploy="$(cd "${script_dir}/../deploy" && pwd)"
fi

fetch_file() {
  local name="$1"
  if [[ -n "${local_deploy}" ]]; then
    cp "${local_deploy}/${name}" "${INSTALL_DIR}/${name}"
  else
    curl -fsSL "${REPO_RAW}/${REF}/deploy/${name}" -o "${INSTALL_DIR}/${name}.tmp" \
      || die "could not download deploy/${name} from ${REPO_RAW}/${REF}"
    mv "${INSTALL_DIR}/${name}.tmp" "${INSTALL_DIR}/${name}"
  fi
}

file_sum() { cksum <"$1" 2>/dev/null || true; }
caddyfile_before="$(file_sum "${INSTALL_DIR}/Caddyfile")"

if [[ "${UPGRADE}" -eq 1 || ! -f "${INSTALL_DIR}/docker-compose.yml" ]]; then
  fetch_file docker-compose.yml
  fetch_file Caddyfile
  fetch_file .env.example
fi

compose() { docker compose --project-directory "${INSTALL_DIR}" -f "${INSTALL_DIR}/docker-compose.yml" "$@"; }

compose config --quiet || die "docker-compose.yml or .env is invalid; see the message above."

if [[ "${START}" -ne 1 ]]; then
  bold "Files written to ${INSTALL_DIR}."
  if [[ "${OPENMEET_MULTI_TENANT}" == 1 ]]; then
    info "Before starting shared teams, back up the database and stop older services."
    info "Follow https://openmeet.io/docs/self-hosting/teams/ for activation."
  else
    info "Start with: cd ${INSTALL_DIR} && docker compose up -d"
  fi
  exit 0
fi

# --- Images ------------------------------------------------------------------

if [[ -n "${BUILD_SRC}" ]]; then
  src="$(cd "${BUILD_SRC}" && pwd)"
  bold "Building images from ${src}"
  docker build -f "${src}/apps/web/Dockerfile" --target web -t openmeet-web:local "${src}"
  docker build -f "${src}/apps/web/Dockerfile" --target worker -t openmeet-worker:local "${src}"
  env_set OPENMEET_WEB_IMAGE openmeet-web
  env_set OPENMEET_WORKER_IMAGE openmeet-worker
  env_set OPENMEET_VERSION local
else
  bold "Pulling images"
  if [[ "$(env_get OPENMEET_VERSION)" == local ]]; then
    # An earlier --build run: the OpenMeet images exist only on this host, so
    # pull just the third-party ones (no "pull access denied" noise).
    # shellcheck disable=SC2046
    compose pull --quiet --ignore-pull-failures \
      $(compose config --services | grep -vxE 'migrate|web|worker|collab|meeting-agent') || true
  else
    compose pull --quiet --ignore-pull-failures || true
  fi
  version="$(env_get OPENMEET_VERSION)"
  missing=""
  for name in $(compose config --images 2>/dev/null | grep -E 'openmeet-(web|worker)' | sort -u); do
    docker image inspect "${name}" >/dev/null 2>&1 || missing="${missing} ${name}"
  done
  if [[ -n "${missing}" ]]; then
    die "could not get${missing}. If the images are private, run: docker login ghcr.io (a GitHub token with read:packages), then re-run. Or build from a checkout with --build PATH. Tag in use: ${version}."
  fi
fi

# --- Start -------------------------------------------------------------------

if [[ "${OPENMEET_MULTI_TENANT}" == 1 ]]; then
  # Check the selected image and settings before stopping any running app.
  compose run --rm --no-deps -T worker npm run check:teams -- --require-shared
  services=(web worker collab meeting-agent)
  running="$(compose --profile captions ps --status running -q "${services[@]}")"
  for container in ${running}; do
    shared="$(docker inspect --format '{{ range .Config.Env }}{{ if eq . "OPENMEET_MULTI_TENANT=1" }}yes{{ end }}{{ end }}' "${container}")"
    if [[ "${shared}" != yes ]]; then
      bold "Stopping older OpenMeet services before shared team activation"
      compose --profile captions stop "${services[@]}"
      break
    fi
  done
fi

finish_settings commit
trap - EXIT

# Recording turned off: stop Egress and Redis from an earlier run (services
# outside the active profiles are not orphans, so `up` leaves them running).
if [[ "${RECORDING_ON}" -eq 0 ]]; then
  compose --profile recording rm --stop --force egress redis >/dev/null 2>&1 || true
fi

bold "Starting OpenMeet (first start takes a few minutes while Rocket.Chat initialises)"
compose up -d --remove-orphans --wait --wait-timeout 600 || {
  warn "some services are not healthy yet. Check: cd ${INSTALL_DIR} && docker compose ps && docker compose logs --tail 50"
  exit 1
}

# Caddy reads its config once, and Compose does not notice a changed
# Caddyfile (a bind-mounted file), so recreate it when an upgrade changed it.
if [[ -n "${caddyfile_before}" && "${caddyfile_before}" != "$(file_sum "${INSTALL_DIR}/Caddyfile")" ]]; then
  compose up -d --no-deps --force-recreate --wait --wait-timeout 120 caddy \
    || warn "Caddy did not restart cleanly. Check: cd ${INSTALL_DIR} && docker compose logs caddy"
fi

public_url="$(env_get OPENMEET_PUBLIC_URL)"
[[ -n "${public_url}" ]] || public_url="https://${DOMAIN}"

echo
bold "OpenMeet is running at ${public_url}"
echo
if [[ "${OPENMEET_MULTI_TENANT}" == 0 ]]; then
  info "Team access code: $(env_get OPENMEET_ACCESS_CODE)"
fi
info "Settings and secrets: ${ENV_FILE} (keep it private, back it up)"
echo
bold "First steps"
lk_tcp="$(env_get LIVEKIT_TCP_PORT)"; lk_udp="$(env_get LIVEKIT_UDP_PORT)"
http_port="$(env_get HTTP_PORT)"
info "1. DNS: point ${DOMAIN} at this server. Open ports ${http_port:-80}/tcp, ${https_port:-443}/tcp+udp,"
info "   ${lk_tcp:-7881}/tcp and ${lk_udp:-7882}/udp in the firewall."
if [[ "${OPENMEET_MULTI_TENANT}" == 1 ]]; then
  info "2. Open ${public_url} and sign in with your verified account."
  info "3. Open Teams in the account menu to create a team or invite members."
else
  info "2. Open ${public_url}, sign in with your name, email and the access code."
  info "3. Make yourself an admin after your first sign-in:"
  info "   cd ${INSTALL_DIR} && docker compose exec worker node scripts/make-admin.mjs ${EMAIL}"
fi
info "4. AI notes and assistant: set the LLM values from .env.example in .env."
if [[ "${RECORDING_ON}" -eq 1 ]]; then
  info "5. Recording: LiveKit Egress records on this server. Record one short test call;"
  info "   Egress needs this server to reach its own public IP."
else
  info "5. Recording: the host's browser records calls. For server-side recording"
  info "   (LiveKit Egress), re-run the installer with --with-recording."
fi
if [[ -n "${BUILD_SRC}" ]]; then
  info "Upgrade later: git pull in ${src}, then run this installer again with --build ${src} --upgrade."
else
  info "Upgrade later with: bash install.sh --upgrade (or re-run the curl command with --upgrade)."
fi
