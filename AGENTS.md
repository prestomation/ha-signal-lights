---
title: Agent guide
summary: The hard gates for every change to Signal Lights, and the rules files and design docs by topic.
---

# AGENTS.md — Signal Lights

## What This Is

A Home Assistant custom integration that manages a priority queue of colored
light signals. Register physical HA light entities as outputs, define signals
with colors and priorities, and the engine pushes the winning color to lights.

## Where the rules are

| Topic | File |
|---|---|
| Writing style and glossary | [writing-style.md](.amazonq/rules/writing-style.md) |
| Dev docs, design docs, `ci/docs.py` | [dev-docs.md](.amazonq/rules/dev-docs.md) |
| How each subsystem works | [docs/design/](docs/design/architecture.md) |
| The docs site | [website/README.md](website/README.md) |
| Ideas that are not built | [IDEAS.md](IDEAS.md) |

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

docs/
├── design/                           # Design docs: goals, design, trade-offs
└── guide/                            # The user guide. The website renders it.

website/                              # Docusaurus docs site (see website/README.md)
ci/docs.py                            # Docs CLI and the docs-audit gate
.vale.ini, styles/                    # Prose lint rules (STE and AI tells)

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

## Hard Gates

### Writing

- **All English text follows the shared style guides.** `Style: prestomation/style-guides`.
  This includes docs, strings, comments, PR text and chat replies. Read
  [writing-style.md](.amazonq/rules/writing-style.md) before you write prose. The `vale` job
  in `lint.yml` checks the lines that a PR adds.

### Docs

- **A new user feature is documented in `docs/guide/` in the same change.** `README.md`
  stays a short overview that links to the docs site.
- **Edit the sources, never the generated trees** `website/docs/guide/` and
  `website/developer/`.
- **A new guide page needs an entry in `website/scripts/doc-map.mjs`.** The site build
  fails on a page with no entry.
- **Before you change code, run `python3 ci/docs.py for <path>`.** It prints the design docs
  and goals for the file.
- **On design-doc drift, check the goals.** If the change works against a goal, stop and ask
  the user. Else make the doc describe the code as it is now and run
  `python3 ci/docs.py stamp <id>`.
- **Each new source file under `custom_components/signal_lights/` goes in 1 design doc's
  `implements`.** Unbuilt work goes in `IDEAS.md`.
- **Caps**: design 150 lines, reference 300, rules 200, process 200, backlog 300, 100
  characters a line, and 250 lines for `CLAUDE.md` plus this file.
- **A guide image is made by a capture, never committed.** Read the rules in
  [dev-docs.md](.amazonq/rules/dev-docs.md#guide-images). A new surface of the card needs a
  spec in `tests/e2e/tests/` and, if a guide page shows it, a `docShot` in
  `tests/e2e/screenshots.capture.ts`.
- `docs-audit` in `lint.yml` runs `python3 ci/docs.py check --base origin/main`.
- A convention that is new or changed updates `.amazonq/rules/` in the same change.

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

# Docs (pip install PyYAML)
python3 ci/docs.py check --base origin/main
```

See CONTRIBUTING.md for full details including integration tests.
