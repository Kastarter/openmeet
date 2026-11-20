#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INFRA_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
SOURCE_DIR="${INFRA_DIR}/jitsi-web-overrides"
TARGET_DIR="${INFRA_DIR}/jitsi-config/web"

mkdir -p "${TARGET_DIR}"
install -m 0644 "${SOURCE_DIR}/custom-config.js" "${TARGET_DIR}/custom-config.js"
install -m 0644 "${SOURCE_DIR}/custom-interface_config.js" "${TARGET_DIR}/custom-interface_config.js"

# Tile theme. plugin.head.html replaces the empty SSI fragment jitsi-meet includes
# at the end of <head>; openmeet-tiles.conf wires both URIs to /config through the
# `include /config/nginx-custom/*.conf` hook already present in meet.conf.
install -m 0644 "${SOURCE_DIR}/plugin.head.html" "${TARGET_DIR}/plugin.head.html"
install -m 0644 "${SOURCE_DIR}/openmeet-tiles.css" "${TARGET_DIR}/openmeet-tiles.css"
mkdir -p "${TARGET_DIR}/nginx-custom"
install -m 0644 "${SOURCE_DIR}/nginx-custom/openmeet-tiles.conf" "${TARGET_DIR}/nginx-custom/openmeet-tiles.conf"

printf 'Applied Jitsi web overrides to %s\n' "${TARGET_DIR}"
printf 'plugin.head.html and openmeet-tiles.css are picked up on the next request.\n'
printf 'nginx-custom/openmeet-tiles.conf needs a reload:\n'
printf '  docker exec docker-jitsi-meet-web-1 nginx -s reload\n'
