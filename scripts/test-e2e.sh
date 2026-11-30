#!/usr/bin/env bash
# Run the Playwright tests. Home Assistant must run on $HA_URL (scripts/e2e-up.sh).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../tests/e2e"
if [ ! -d node_modules ]; then
  npm ci
fi
exec npx playwright test "$@"
