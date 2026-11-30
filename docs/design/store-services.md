---
title: Store and services
summary: How the store keeps the setup, which checks the services make and what the websocket commands return.
implements:
  - custom_components/signal_lights/store.py
  - custom_components/signal_lights/services.py
  - custom_components/signal_lights/services.yaml
  - custom_components/signal_lights/websocket.py
related: [coordinator, card]
source_hash: 4a2a9e899e30
---

# Store and services

The store keeps the data of 1 setup. The services change it. The websocket commands read
it for the card.

## Goals

- **G1. Each data action is a service.** The card calls the same services as an automation.
- **G2. A clear error.** A service that fails raises `ServiceValidationError`, so the card
  and the caller can show the message.
- **G3. Limits.** A setup has at most 50 signals, 20 lights and 10 notify targets.
- **G4. Normal data.** The store gives each signal all fields, so old data loads.

## Non-goals

- A migration of the storage version. The version is 1.
- A per-user permission. A service is open to every user, except the template trigger mode.

## Design

### Store

The file is `.storage/signal_lights_<entry_id>`. It holds `lights`, `signals` and
`notifications`. A light has an `entity_id` and a `brightness`. The fields of a signal
are `name`, `sort_order`, `color`, `trigger_type`, `trigger_mode`, `trigger_config`,
`template`, `duration` and `light_filter`.

`load` gives a default to each missing field and drops the old `priority` field. If a
signal has no template and its mode is not `template`, `load` builds the template again
from the trigger config. A new signal goes to the end of the list. A removal or a reorder
numbers the `sort_order` values again from 0.

### Services

| Service | Change |
|---|---|
| `trigger_signal`, `dismiss_signal`, `refresh` | The engine only. |
| `add_light`, `remove_light` | The registered lights. |
| `add_signal`, `update_signal`, `remove_signal`, `reorder_signals` | The signals. |
| `configure_notifications` | The notification settings. |
| `set_cycle_interval` | The entry option `cycle_interval_seconds`. |

Each service takes the optional `config_entry_id`. It is not needed if 1 setup exists. A
service fails if no setup matches, or if many exist and none is named.

A signal change checks the trigger config, builds the template if it is missing and checks
the Jinja2 syntax. It then reloads the coordinator. An added signal must have a name that is
new. A light can belong to 1 setup only.

The template trigger mode needs an admin user. The check does not apply to a call with no
user, as from an automation.

### Websocket commands

`signal_lights/config` returns the snapshot of each setup, or of the setup in `entry_id`.
`signal_lights/subscribe` returns the same snapshot and sends the full list again after each
coordinator update. Both commands are admin-only.

A snapshot holds the signals, the lights and the notifications. It also holds the state of
the setup: the active signal and color, the names of the active signals, the queue depth,
the template errors by signal, the cycle interval and the cycle index.

## Trade-offs

- **Services open to users.** The card calls the services for the user of the dashboard. A
  non-admin user can change lights and signals. Only the template mode is limited.
- **Full snapshot on each update.** The list is small, so the client has no merge work.

## One-way doors

- The service names, their fields and their error behavior.
- The storage shape.
- The websocket command names and the snapshot keys.
