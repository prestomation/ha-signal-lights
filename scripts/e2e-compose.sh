#!/usr/bin/env bash
# Run `docker compose` on the browser-test stack: the project `sl-e2e` (override with
# COMPOSE_PROJECT) with both compose files. e2e-up.sh, e2e.yml and the log steps all
# use this script, so they cannot use different projects or files.
#
#   bash scripts/e2e-compose.sh logs homeassistant
#   bash scripts/e2e-compose.sh down -v
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
exec docker compose -p "${COMPOSE_PROJECT:-sl-e2e}" \
  -f "$ROOT/tests/integration/docker-compose.yml" \
  -f "$ROOT/tests/e2e/docker-compose.e2e.yml" "$@"
