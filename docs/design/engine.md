---
title: Engine
summary: How the pure engine decides which signal is active and which color each light gets.
implements:
  - custom_components/signal_lights/engine.py
related: [architecture, coordinator]
source_hash: f60653e05621
---

# Engine

`engine.py` holds the rules. It imports no Home Assistant code, so `tests/test_engine.py`
runs it alone.

## Goals

- **G1. Priority by position.** The `sort_order` of a signal is its position. A lower value
  wins.
- **G2. A winner for each light.** A signal can name the lights that it applies to. The winner
  of a light is the first active signal that applies to it.
- **G3. Safe templates.** A trigger mode that is not `template` builds its template from
  checked values. A value cannot add Jinja2 code.
- **G4. Event signals do not fire at start.** Home Assistant sets entities from `unknown` to
  their restored state at start. That change is not an event.

## Non-goals

- A read of the state machine. The coordinator reads it and tells the engine.
- A clock of its own. The engine uses `time.monotonic()` for the expiry of an event signal.
- A tie-break by time of activation. The sort is stable, so signals with the same position
  keep the order of the active list.

## Design

### Signals and lights

A `Signal` has a name, a color, a trigger type, a template, a duration, a light filter, a
`sort_order`, a trigger mode and a trigger config. A `LightConfig` has an entity ID and a
brightness. An empty light filter means all lights.

### Trigger modes

| Mode | Config keys | Template that the engine builds |
|---|---|---|
| `entity_equals` | `entity_id`, `state` | `is_state(entity_id, state)` |
| `entity_on` | `entity_id` | `is_state(entity_id, 'on')` |
| `numeric_threshold` | `entity_id`, `threshold`, `direction` | `states(entity_id) \| float(0)` above or below the threshold |
| `template` | `template` | The template as written. |

`validate_trigger_config` returns the list of errors for a config. An entity ID must match
`domain.object_id` in lower case. A state must not hold a quote, a brace or a slash.
`generate_template_from_trigger` raises `ValueError` if the config is not valid.

### Active signals

`activate_signal` adds a signal to the active list. It does nothing if the signal is
active already. An event signal with a duration above 0 gets an expiry time. A condition
signal has none. `deactivate_signal` and `dismiss_signal` remove a signal at once.
`cleanup_expired` removes the event signals whose time is over.

`set_signals` gives each active signal its new definition, so a new color, position or light
filter applies at the next evaluation. The end of an event signal is its activation time plus
its duration. A new duration moves the end, and the event ends at once if that time is over.

`should_activate_from_template` says if a true template result activates a signal. A
condition signal always activates, but an event signal activates only when the coordinator
has armed events.

### Evaluation

`evaluate` returns a map from light to a color and a brightness, or to `None`. `None` means
that the light turns off. `get_global_winner` ignores the light filters. `get_queue_depth`
counts the active signals.

## Trade-offs

- **Plain lists without a lock.** The coordinator calls the engine from the event loop, so a
  thread must not call it.
- **A cache of the sorted list.** Each change drops the cache. The list is short, so the
  sort is cheap.

## One-way doors

- The trigger mode names and the keys of a trigger config. They are stored.
- The meaning of an empty light filter.
