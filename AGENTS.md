# AGENTS.md — Signal Lights

## What This Is

A Home Assistant custom integration that manages a priority queue of colored
light signals. Register physical HA light entities as outputs, define signals
with colors and priorities, and the engine pushes the winning color to lights.

## Repo Structure

```
custom_components/signal_lights/
├── __init__.py          # Entry setup, service registration
├── manifest.json        # HA integration manifest
├── const.py             # Domain, platforms, storage constants
├── config_flow.py       # Config flow + options flow
├── coordinator.py       # DataUpdateCoordinator + template tracking
├── engine.py            # Pure Python signal evaluation engine
├── store.py             # .storage JSON persistence
├── sensor.py            # Status sensors (active signal, color, queue depth)
├── binary_sensor.py     # Active binary sensor
├── services.py          # Service handlers
├── services.yaml        # Service definitions for HA UI
├── diagnostics.py       # HACS diagnostics support
├── strings.json         # UI strings
└── translations/en.json # English translations

scripts/
├── check_ha_log.py                   # Log gate for the HA container log (stdlib only)
├── ha_log_allowlist.txt              # Allowed log messages, each with a reason
└── wait-for-ha.sh

tests/
├── test_engine.py                    # Unit tests (pure Python)
├── unit/                             # Unit tests; conftest.py enables blockbuster
└── integration/
    ├── conftest.py                   # Docker HA bootstrap helpers
    ├── docker-compose.yml            # HA container for tests
    ├── ha_config/                    # Test HA config
    │   ├── configuration.yaml
    │   └── .storage/
    │       ├── core.config_entries   # Pre-seeded config entry
    │       └── signal_lights         # Pre-seeded test signals
    ├── test_lifecycle.py             # Integration tests
    └── test_surfaces.py              # Touches diagnostics, options flow, each service
```

## Key Design Decisions

- **engine.py is pure Python** — no HA imports, fully unit-testable
- **Template tracking via async_track_template_result** — efficient, event-driven
- **30s fallback polling** — catches expired event signals
- **Per-light filtering** — signals can target specific lights
- **Sort order tie-breaking** — deterministic when priorities match

## Destructive Actions in the Card

- Every action that loses data asks first, through one confirm dialog
  (`_confirmDestructive` in `signal-lights-card.js`). There is no undo and no
  two-tap button.
- The dialog has role `alertdialog` and `aria-describedby`. Cancel has the
  focus. Tab stays inside. Escape and a tap outside cancel. The title names the
  item. The confirm button has an action word ("Remove signal").
- `tests/frontend/destructive-scan.test.js` fails when a remove, delete,
  discard or clear service is called outside the dialog. An exception needs an
  `ALLOW` entry with a reason.
- Reversible buttons (Dismiss signal) and Cancel on an unsaved form ask nothing.

## Changelog Conventions

CHANGELOG.md is written for end users, never for developers:

- Describe bugs and features only by their user-visible behavior
  (e.g. "the Save button appeared to do nothing"), not by their cause or fix.
- Never mention implementation details: class/function names, internal APIs,
  file names, error types, or frontend/backend mechanics.
- Developer-facing changes (test harnesses, CI, refactors, tooling) do not
  get changelog entries at all — they belong in commit messages and PR
  descriptions.

## Codeowner

@prestomation

## HA Compatibility

- Minimum version: 2024.1
- IoT class: local_push
- No external dependencies

## Testing

Run all checks before pushing:

```bash
# Python unit tests
python -m pytest tests/test_engine.py -v

# JS unit tests
npm test

# Compile check
find custom_components -name "*.py" -exec python -m py_compile {} +
```

See CONTRIBUTING.md for full details including integration tests.
