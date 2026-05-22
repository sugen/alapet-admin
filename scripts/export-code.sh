#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROJECT_NAME="$(basename "${ROOT_DIR}")"
WORKSPACE_ROOT="$(cd "${ROOT_DIR}/.." && pwd)"

exec bash "${WORKSPACE_ROOT}/scripts/export-code.sh" "${PROJECT_NAME}"