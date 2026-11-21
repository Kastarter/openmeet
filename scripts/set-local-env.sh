#!/usr/bin/env bash
# Interactively collect local-testing credentials and write them into apps/web/.env.
#
# Run this from a real terminal (it prompts for input):
#   ./scripts/set-local-env.sh
#
# - Secrets are read with echo disabled and never printed back.
# - Press Enter at any prompt to KEEP the current value (or skip if unset).
# - Existing keys are updated in place; new keys are appended.
# - apps/web/.env is gitignored and is chmod 600 by this script.
#
# Live captions are configured separately (SPEECH_PROVIDER, see
# apps/web/.env.production.example); the first section here is speech
# recognition for recorded meetings.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${ROOT_DIR}/apps/web/.env"

if [[ ! -f "${ENV_FILE}" ]]; then
  printf 'Creating %s\n' "${ENV_FILE}"
  (umask 077; : >"${ENV_FILE}")
fi

# Restrict an existing file before the interactive flow and before Python writes
# secrets, so an interruption cannot leave credentials group/world-readable.
chmod 600 "${ENV_FILE}"

BACKUP="${ENV_FILE}.bak.$(date +%Y%m%d-%H%M%S)"
cp "${ENV_FILE}" "${BACKUP}"
printf 'Backup written to %s\n\n' "${BACKUP}"

PAIRS_FILE="$(mktemp -t openmeet-env)"
trap 'rm -f "${PAIRS_FILE}"' EXIT
chmod 600 "${PAIRS_FILE}"

current_value() {
  # Strip optional surrounding quotes from the existing value.
  sed -n -E "s/^$1=\"?([^\"]*)\"?$/\1/p" "${ENV_FILE}" | tail -1
}

# stage KEY VALUE: queue a key for writing
stage() {
  printf '%s\t%s\n' "$1" "$2" >>"${PAIRS_FILE}"
}

# ask KEY "Label" [secret|plain] [default]
ask() {
  local key="$1" label="$2" mode="${3:-plain}" default="${4:-}"
  local existing reply shown

  existing="$(current_value "${key}")"

  if [[ -n "${existing}" ]]; then
    if [[ "${mode}" == "secret" ]]; then
      shown="(currently set, ${#existing} chars)"
    else
      shown="(currently: ${existing})"
    fi
  elif [[ -n "${default}" ]]; then
    shown="(default: ${default})"
  else
    shown="(unset)"
  fi

  if [[ "${mode}" == "secret" ]]; then
    read -r -s -p "${label} ${shown}: " reply
    printf '\n'
  else
    read -r -p "${label} ${shown}: " reply
  fi

  # Users often paste values that already carry surrounding quotes; writing them
  # verbatim produces KEY=""value"", which breaks docker compose's .env parser.
  reply="${reply#"${reply%%[![:space:]]*}"}"
  reply="${reply%"${reply##*[![:space:]]}"}"
  while [[ ${#reply} -ge 2 && "${reply:0:1}" == '"' && "${reply: -1}" == '"' ]]; do
    reply="${reply:1:${#reply}-2}"
  done
  reply="${reply//\"/}"

  if [[ -z "${reply}" ]]; then
    # Keep existing; otherwise fall back to the default if there is one.
    if [[ -z "${existing}" && -n "${default}" ]]; then
      stage "${key}" "${default}"
    fi
    return 0
  fi

  stage "${key}" "${reply}"
}

printf '=== Recording transcription ===\n'
printf 'Turns uploaded recordings into transcripts for AI notes.\n'
printf 'Leave the API key blank to skip this whole section.\n\n'

ask SAUTECH_ASR_API_KEY  "  Sautech API key" secret
if [[ -n "$(current_value SAUTECH_ASR_API_KEY)" ]] || grep -q '^SAUTECH_ASR_API_KEY' "${PAIRS_FILE}" 2>/dev/null; then
  ask SAUTECH_ASR_ENDPOINT "  Sautech endpoint (wss://...)" plain
  ask SAUTECH_ASR_ORIGIN   "  Sautech origin (https://...)" plain
  ask SAUTECH_ASR_PATH     "  Sautech socket.io path" plain "/realtime/socket.io/"
  ask SAUTECH_ASR_LANGUAGE "  Sautech language" plain "codeswitch"
fi

printf '\n=== LLM provider ===\n'
printf 'Choose the model backend for notes, the assistant, meeting chat and translation.\n'
printf '  1) Bedrock    2) OpenAI-compatible server    3) Skip\n'
read -r -p "Choice [3]: " provider_choice
provider_choice="${provider_choice:-3}"

case "${provider_choice}" in
  1)
    stage LLM_PROVIDER "bedrock"
    ask AWS_ACCESS_KEY_ID     "  AWS access key id" secret
    ask AWS_SECRET_ACCESS_KEY "  AWS secret access key" secret
    ask AWS_SESSION_TOKEN     "  AWS session token (blank if permanent creds)" secret
    ask AWS_REGION            "  AWS region" plain "us-east-1"
    ask BEDROCK_MODEL_ID      "  Bedrock model id (quality)" plain
    ask BEDROCK_FAST_MODEL_ID "  Bedrock fast model id (blank = same)" plain
    # Bedrock's AWS_* credentials can otherwise hijack the local MinIO S3 client.
    stage S3_ACCESS_KEY_ID     "openmeet"
    stage S3_SECRET_ACCESS_KEY "openmeet-recordings-local"
    stage S3_ENDPOINT          "http://127.0.0.1:9100"
    stage S3_PUBLIC_ENDPOINT   "http://127.0.0.1:9100"
    stage S3_BUCKET            "recordings"
    stage S3_REGION            "us-east-1"
    printf '  (pinned S3_* to local MinIO so AWS_* cannot override recording storage)\n'
    ;;
  2)
    stage LLM_PROVIDER "openai-compatible"
    ask LLM_OPENAI_BASE_URL   "  Base URL (…/v1)" plain "http://127.0.0.1:11434/v1"
    ask LLM_OPENAI_API_KEY    "  API key (blank if none)" secret
    ask LLM_OPENAI_MODEL      "  Model" plain
    ask LLM_OPENAI_FAST_MODEL "  Fast model (blank = same)" plain
    ;;
  *)
    printf 'Skipping LLM provider.\n'
    ;;
esac

printf '\n=== LiveKit (meeting video) ===\n'
printf 'Leave blank to keep the local dev server (ws://localhost:7880). Generate keys with: livekit-server generate-keys\n\n'
ask LIVEKIT_URL             "  LIVEKIT_URL (server API, ws:// or wss://)" plain
ask NEXT_PUBLIC_LIVEKIT_URL "  NEXT_PUBLIC_LIVEKIT_URL (browser, wss:// in production)" plain
ask LIVEKIT_API_KEY         "  LIVEKIT_API_KEY" plain
ask LIVEKIT_API_SECRET      "  LIVEKIT_API_SECRET (32+ characters)" secret

if [[ ! -s "${PAIRS_FILE}" ]]; then
  printf '\nNothing entered. %s left unchanged.\n' "${ENV_FILE}"
  rm -f "${BACKUP}"
  exit 0
fi

python3 - "${ENV_FILE}" "${PAIRS_FILE}" <<'PY'
import sys, re, pathlib

env_path = pathlib.Path(sys.argv[1])
pairs_path = pathlib.Path(sys.argv[2])
text = env_path.read_text()

updated, added = [], []
for line in pairs_path.read_text().splitlines():
    if not line.strip():
        continue
    key, _, value = line.partition("\t")
    pattern = re.compile(rf'^{re.escape(key)}=.*$', re.M)
    replacement = f'{key}="{value}"'
    if pattern.search(text):
        text = pattern.sub(lambda _m: replacement, text, count=1)
        updated.append(key)
    else:
        if not text.endswith("\n"):
            text += "\n"
        text += replacement + "\n"
        added.append(key)

env_path.write_text(text)
if updated:
    print("Updated: " + ", ".join(updated))
if added:
    print("Added:   " + ", ".join(added))
PY

chmod 600 "${ENV_FILE}"

printf '\nWrote %s (chmod 600).\n' "${ENV_FILE}"
printf 'Restart the stack so the portal, meeting agent, and worker pick the values up:\n\n'
printf '  ./scripts/start-all.sh\n\n'
printf 'If something looks wrong, restore with:\n'
printf '  cp %s %s\n' "${BACKUP}" "${ENV_FILE}"
