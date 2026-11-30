#!/usr/bin/env bash
# Start the browser-test stack from the committed seed and wait for Home Assistant.
#
#   bash scripts/e2e-up.sh          # start, wait, leave it running
#   bash scripts/e2e-compose.sh down -v   # stop it
#
# Each run starts from the committed seed: the runtime files under
# tests/e2e/ha_config/ are removed first. Home Assistant runs as root in the
# container, so a file that it wrote can need `sudo` to delete.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
CONFIG="tests/e2e/ha_config"

bash scripts/e2e-compose.sh down -v >/dev/null 2>&1 || true
# Remove what an earlier run wrote. Only files that git ignores go. The seed stays.
if ! git clean -fdXq "$CONFIG/"; then
  echo "[e2e-up] Could not remove the files of an earlier run in $CONFIG/." >&2
  echo "[e2e-up] Home Assistant runs as root, so remove them with: sudo git clean -fdX $CONFIG/" >&2
  exit 1
fi
git checkout -- "$CONFIG/.storage"

bash scripts/e2e-compose.sh up -d
bash scripts/wait-for-ha.sh 90
