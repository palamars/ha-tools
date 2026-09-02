#!/bin/sh

set -eu

readonly DATA_DIR="/app/data"
readonly KEY_FILE="${DATA_DIR}/.encryption_key"

umask 077
mkdir -p "${DATA_DIR}"

if [ ! -e "${KEY_FILE}" ]; then
    temporary_key="${KEY_FILE}.tmp.$$"
    trap 'rm -f "${temporary_key:-}"' EXIT HUP INT TERM
    openssl rand -hex 32 > "${temporary_key}"
    chmod 0600 "${temporary_key}"
    mv "${temporary_key}" "${KEY_FILE}"
    trap - EXIT HUP INT TERM
    echo "[ha-nexterm] Generated a persistent encryption key."
fi

if [ ! -f "${KEY_FILE}" ] || [ ! -s "${KEY_FILE}" ]; then
    echo "[ha-nexterm] ERROR: ${KEY_FILE} is not a non-empty regular file." >&2
    exit 1
fi

ENCRYPTION_KEY="$(tr -d '\r\n' < "${KEY_FILE}")"

if [ "${#ENCRYPTION_KEY}" -ne 64 ]; then
    echo "[ha-nexterm] ERROR: persistent encryption key must contain exactly 64 hexadecimal characters." >&2
    exit 1
fi

case "${ENCRYPTION_KEY}" in
    *[!0-9a-fA-F]*)
        echo "[ha-nexterm] ERROR: persistent encryption key contains invalid characters." >&2
        exit 1
        ;;
esac

export ENCRYPTION_KEY

echo "[ha-nexterm] Starting Nexterm on port ${SERVER_PORT:-6989}."
exec /bin/sh /app/docker-start.sh
