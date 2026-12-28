---
title: Coordinator
summary: How the coordinator connects the engine to templates, lights and notifications.
implements:
  - custom_components/signal_lights/coordinator.py
  - custom_components/signal_lights/sensor.py
  - custom_components/signal_lights/binary_sensor.py
related: [engine, store-services]
source_hash: ba48dd693794
---

# Coordinator

`SignalLightsCoordinator` connects the engine to Home Assistant. The signals come from the
store and the template results come from Home Assistant. The coordinator sets the colors of
the lights through the `light` services and sends the notifications.

## Goals

- **G1. Event driven.** Home Assistant calls the coordinator when a template result changes,
  so the coordinator does not poll the state machine.
- **G2. One push at a time.** A lock makes each flush of lights, notifications and data run
  alone.
- **G3. Expiry without a change.** The end of an event signal is not a state change, so a poll
  every 30 seconds finds it.
- **G4. One bad signal does not stop the others.** A template that does not parse is skipped
  and its error is reported.

## Non-goals

- A wait for a light to reach a color. The `light.turn_on` call does not block.
- A restore of active signals after a restart. Condition signals read their template again.
  Event signals stay off.

## Design

### Template tracking

`async_setup` loads the engine from the store and starts `async_track_template_result` for the
template of each signal. A true result activates the signal through
`should_activate_from_template`. For a condition signal, a false result or an error result
turns the signal off. Each callback ends with a flush.

A result is true if it is a true boolean, one of the strings `true`, `on`, `yes` or `1` in any
case, or a number that is not 0.

### First results

`async_track_template_result` reports only a later update, so `_read_first_results` calls
`async_refresh` on each tracker. It runs after each reload of the config, at the setup of an
entry in a running Home Assistant, and when Home Assistant has started. The caller flushes once.

- A condition signal gets the state of its first result.
- An event signal never becomes active from a first result, because it needs a change.
- If the result is the same as before the reload, the signal stays as it is. A dismissed
  signal stays off when the user saves another signal.

A reload turns off each active signal that is gone or has another template or trigger type,
before it reads the first results.

An entity that is not loaded yet counts as 0 and can make a numeric trigger true. During the
start, the coordinator reads the first results only after `homeassistant_started`.

### Armed events

At start the coordinator listens for `homeassistant_started` and arms event signals only
after it, or at once if Home Assistant runs already, as for an added setup or a reload.
Condition signals never wait for the flag, because they show the current state.

### Flush

A flush does 3 things in order: it pushes the lights, it applies the notifications and it
sets the coordinator data. The data feeds the sensors and the websocket updates.

### Light push

Without cycling, each light gets the color of its winner at its brightness. A light with no
winner turns off. Each call is non-blocking. A failure on 1 light is logged and does not stop
the others.

### Cycling

If the cycle interval is above 0 and 2 or more signals are active, the coordinator shows
the active signals in order, each for the interval. A timer moves the index. A light that
a shown signal does not apply to shows its own winner. The sensors report the signal that
is on display. Cycling stops when fewer than 2 signals are active.

### Notifications

If notifications are on, a change of the list of active names sends a message. The message
lists the active signals in priority order. It goes to a persistent notification with a
tag for the setup and to each notify target. When no signal is active, the coordinator
dismisses the persistent notification and sends `clear_notification` to each target. A
target must match `notify.<name>`. The coordinator skips any other value.

### Entities

```text
sensor.signal_lights_active_signal   The name of the displayed signal, or none.
sensor.signal_lights_active_color    The hex color, or #000000.
sensor.signal_lights_queue_depth     The number of active signals.
binary_sensor.signal_lights_active   On when any signal is active.
```

The active signal sensor also has the attribute `active_signal_names`.

## Trade-offs

- **Poll as a fallback.** The 30 second poll is slow for an event signal with a short
  duration. A signal can stay on up to 30 seconds past its end.
- **Full flush on each change.** The flush sends a call for each light even if the color
  did not change. The list of lights is short.

## One-way doors

- The entity names and unique IDs.
- The attribute `active_signal_names`.
- The notification tag `signal_lights_<entry_id>` and the `clear_notification` message.
