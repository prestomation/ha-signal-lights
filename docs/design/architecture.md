---
title: Architecture
summary: What Signal Lights is, its goals, the modules, the setup order and the index of the design docs.
implements:
  - custom_components/signal_lights/__init__.py
  - custom_components/signal_lights/const.py
  - custom_components/signal_lights/config_flow.py
  - custom_components/signal_lights/diagnostics.py
  - custom_components/signal_lights/manifest.json
related: [engine, coordinator, store-services, card]
source_hash: 86f5db55f206
---

# Architecture

Signal Lights is a Home Assistant integration (domain `signal_lights`). It keeps a priority
list of signals. Each signal has a color and a trigger. The integration pushes the color of
the winning signal to the lights that the user registered.

## Goals

- **G1. The highest priority wins.** When many signals are active, the first signal in the
  list decides the color of a light.
- **G2. Lights the user already owns.** An output is a Home Assistant `light` entity. The
  integration adds no device of its own.
- **G3. Home Assistant does the watching.** A trigger is a template. Home Assistant tracks the
  template and calls the integration when its result changes.
- **G4. Testable core.** The rules for priority and for expiry run without Home Assistant.
- **G5. Services first.** Each data action is a `signal_lights.*` service, so an automation
  can do what the card does.
- **G6. Several setups.** A user can add more than 1 setup. Each setup has its own lights,
  signals and notifications.

## Non-goals

- A light that is not a Home Assistant entity.
- A color effect, such as a flash or a fade. The color changes at once.
- A priority that is a number. The position in the list is the priority.
- A history of past signals.

## Design

### Module map

| Layer | Modules | Rule |
|---|---|---|
| Pure core | `engine.py` | No Home Assistant import. |
| Boundary | `coordinator.py`, `store.py` | Talks to the state machine, the services and storage. |
| Glue | `__init__.py`, `services.py`, `websocket.py`, `config_flow.py`, `diagnostics.py` | Registers and connects. |
| Platforms | `sensor.py`, `binary_sensor.py` | `const.PLATFORMS` lists them. |
| Frontend | `frontend/signal-lights-card.js` | The card and its editor. |

The other design docs are [engine](engine.md), [coordinator](coordinator.md),
[store and services](store-services.md) and [card](card.md).

### Setup

`async_setup_entry` runs these steps in order:

1. Register the static path of the card, and the Lovelace resource if the dashboards use
   storage mode.
2. Load the store of the entry.
3. Make the coordinator, load the engine and start the template tracking.
4. Run the first refresh and keep the coordinator in `entry.runtime_data`.
5. Forward the platforms and register the services.
6. Register the websocket commands, once for all setups.

`async_unload_entry` stops the tracking and unloads the platforms. It removes the services
when the last setup unloads. The card resource stays registered.

### Config entry and options

The config flow asks for a name only. It sets no unique ID, so a user can add many setups.
The options flow is a menu of actions: add or remove a light, add, remove or reorder a signal,
set the notifications and set the cycle interval. The card does the same work with a better
form.

### Diagnostics

The diagnostics report has the config entry, the integration version, the lights, the
signals, the names of the active signals and the queue depth. It reads the version from the
loaded integration, so it does no file read. It redacts no field, because it holds no secret.

## Trade-offs

- **Position as priority.** A user changes the priority by a move in the list. The cost is
  that a priority is not a stable number.
- **One store per setup.** A light belongs to 1 setup only, so 2 setups never fight for a
  light. The cost is a check across setups when a user adds a light.
- **A card for the setup.** The card sets up everything, so the options flow stays short.

## One-way doors

- The domain `signal_lights` and the service names.
- The storage key `signal_lights_<entry_id>` and its JSON shape.
- The unique IDs of the entities, `<entry_id>_active_signal` and the others.
- The static path `/signal_lights` and the card type `custom:signal-lights-card`.
