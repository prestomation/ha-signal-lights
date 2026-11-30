# Contributing to Signal Lights

## Development Setup

### Prerequisites
- Python 3.12+
- Node.js 20+
- Docker (for integration tests)

### Install dependencies

```bash
# Python
pip install -e ".[dev]"

# JavaScript
npm install
```

## Running Tests

### Unit tests (Python engine)
```bash
python -m pytest tests/test_engine.py -v
```

### Unit tests (JavaScript card utilities)
```bash
npm test
```

### Compile check
```bash
find custom_components -name "*.py" -exec python -m py_compile {} +
```

### Integration tests (requires Docker)

The harness manages the Docker lifecycle itself — just run pytest:

```bash
cd tests/integration
python -m pytest . -v --tb=short --timeout=300
```

If Home Assistant is not already running on `:8123`, the session fixture
starts the compose stack, waits for readiness, runs the tests, tears the
stack down, and restores the seeded `.storage` files so repeated runs start
from identical state. If HA is already up (e.g. started manually or by CI),
the fixture uses it as-is and leaves lifecycle management to whoever
started it:

```bash
# optional: manage the stack yourself for faster iteration
cd tests/integration
docker compose up -d
bash ../../scripts/wait-for-ha.sh
python -m pytest . -v --tb=short --timeout=300
docker compose down -v
```

Integration tests talk to HA over both REST and the WebSocket API
(`conftest.HaWsClient`) — the WS path is the same transport the Lovelace
card uses, so service errors and `signal_lights/config` / `subscribe`
behavior are exercised exactly as the card sees them.

### Browser tests (requires Docker)

The browser tests open the card in a real Chromium, in a real Home Assistant. They use the
real `ha-entity-picker` of Home Assistant. They are in `tests/e2e`. The Home Assistant
config for them is in `tests/e2e/ha_config`: demo lights, 2 helpers, and a dashboard that
holds the card.

```bash
npm ci --prefix tests/e2e
cd tests/e2e && npx playwright install chromium && cd ../..
bash scripts/e2e-up.sh                # start Home Assistant from the seed and wait
bash scripts/test-e2e.sh              # run the tests
bash scripts/e2e-compose.sh down -v   # stop it
```

The guide images are made by `tests/e2e/screenshots.capture.ts`. Run them with
`bash ci/capture-docs.sh /tmp/shots`. The docs build runs the same script. Do not commit
the images. See `.amazonq/rules/dev-docs.md`.

The integration tests and the browser tests both use port 8123. Stop one stack before you
start the other. If a Chromium is installed already, set `CHROMIUM_EXEC` to its path.

### Home Assistant log gate

The integration workflow saves the Home Assistant container log (`ha.log`,
uploaded as the `ha-log` artifact) and runs `scripts/check_ha_log.py` on it as
the last step. The check fails on warnings or errors from
`custom_components.signal_lights`, on "Detected blocking call" lines that name
the integration, and on known bad patterns (never-awaited coroutines, slow
callbacks, unclosed resources, deprecation notices). The container runs with
`PYTHONDEVMODE=1` and `PYTHONASYNCIODEBUG=1` so that these show in the log.
`tests/integration/test_surfaces.py` calls diagnostics, the options flow and
each service so that the log has a chance to show a problem.

How to read the output: the gate prints a summary first. Each group has a
count, the rule that matched, the message with names and numbers replaced by
`'*'` and `N`, and the first two examples. The full list of findings follows
under "Details", with the log line number of each. Exit code 1 means findings,
2 means the log had no Home Assistant records (the gate then prints the first
and last lines of the file so you can see the format).

If a message is expected, add a regular expression and a reason comment to
`scripts/ha_log_allowlist.txt`: first a comment line with the reason, then the
regular expression on the next line. An entry without a reason is rejected.
An entry applies to every rule of the gate, so keep it narrow: match the logger name or the full message.

### Run everything (except integration)
```bash
python -m pytest tests/test_engine.py -v && npm test && find custom_components -name "*.py" -exec python -m py_compile {} +
```

## CI Checks

All CI workflows call scripts from `scripts/` — you can run the same checks locally:

| CI Check | Local Command |
|----------|--------------|
| Python unit tests | `python -m pytest tests/test_engine.py -v` |
| JS unit tests | `npm test` |
| Compile check | `find custom_components -name "*.py" -exec python -m py_compile {} +` |
| Async lint (blocking calls in `async def`) | `ruff check --select ASYNC .` |
| Unit tests that load the integration (fail on blocking calls in the event loop, via `blockbuster`) | `python -m pytest tests/unit -v` |
| Home Assistant log gate (after integration tests) | `docker compose -f tests/integration/docker-compose.yml logs --no-color homeassistant > ha.log; python scripts/check_ha_log.py --domain signal_lights ha.log` |
| Integration tests | See above (Docker required) |
| Browser tests (card in a real Home Assistant) | `bash scripts/e2e-up.sh && bash scripts/test-e2e.sh` (Docker required) |
| HACS validation | Runs HACS action (CI only) |
| hassfest validation | Runs hassfest (CI only, but `python -m script.hassfest` works locally with HA dev env) |

## Releases

Releases are produced by merging a PR that bumps the version — on the merge to
`main`, the Release workflow reads the version from `manifest.json`, validates
it, builds `signal_lights.zip`, tags the commit, and publishes the GitHub
release automatically. No manual `git tag`. No commits back to `main` from CI.
The version in `manifest.json` is the single source of truth.

### Full release

Open a PR with exactly these changes and merge it:

- `custom_components/signal_lights/manifest.json` — bump `version` to `X.Y.Z`
- `CHANGELOG.md` — add a `## [X.Y.Z] - YYYY-MM-DD` section

On merge, the workflow verifies a matching `## [X.Y.Z]` changelog section
exists, builds the zip, pushes tag `vX.Y.Z`, and creates the GitHub release
(release notes come from that changelog section). All HACS users are offered
the update. If tag `vX.Y.Z` already exists, the workflow is a no-op.

### Beta release

Same flow, using a PEP 440 pre-release version (`bN` beta, `aN` alpha, `rcN`
release candidate):

- `custom_components/signal_lights/manifest.json` — bump `version` to `X.Y.ZbN` (e.g. `1.4.0b1`)
- `CHANGELOG.md` — add a `## [1.4.0b1] - YYYY-MM-DD` section

CI recognizes the pre-release version string and publishes a GitHub
**pre-release** — HACS only offers it to users who enabled **"Show beta
versions"** for this repository (HACS → Signal Lights → ⋮ → Redownload →
toggle "Show beta versions"). Iterate with `b2`, `b3`, … as needed (each its
own PR, release, and `## [X.Y.ZbN]` changelog section), then cut the final
`X.Y.Z` with a normal bump. The beta version lives in `main`'s `manifest.json`
until that final bump.

A malformed `version` (matching neither `X.Y.Z` nor `X.Y.Z{a|b|rc}N`) fails the
workflow before anything is published.

## Pull Request Process

1. Create a feature branch from `main`
2. Make your changes
3. Run all tests locally (see above)
4. Push and open a PR
5. CI runs automatically — all checks must pass
6. Squash merge when approved

## Code Style

- Python: follow Home Assistant conventions (type hints, async/await patterns)
- JavaScript: vanilla JS, no framework, use `_esc()` for all user data in innerHTML
- All signal names limited to 100 characters
- Notify targets must match `notify.<service_name>` pattern

## Architecture

- `engine.py` — pure Python signal priority queue (no HA dependencies, fully unit-testable)
- `coordinator.py` — HA integration layer (template tracking, light control, notifications)
- `store.py` — local JSON storage (`.storage/signal_lights_{entry_id}`)
- `services.py` — HA service handlers
- `websocket.py` — custom WS API for the Lovelace card
- `frontend/signal-lights-card.js` — Lovelace card (vanilla JS, WS-based data layer)
- `frontend/signal-lights-utils.js` — extracted pure functions for JS unit tests
