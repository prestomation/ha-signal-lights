---
title: Services and events
summary: Every signal_lights service with its fields, the errors that it can raise and the entities to read.
---

# Services

Each action of the card is a service. Use the services in automations and scripts.

Every service takes the optional field `config_entry_id`. It names the setup. If 1 setup
exists, you can leave it out. If many setups exist, a call with no `config_entry_id` fails.

Signal Lights has no events of its own. To react to a change, use the
[entities](entities.md) as triggers.

## Signal services

| Service | Fields | Result |
|---|---|---|
| `signal_lights.trigger_signal` | `name` | Makes the signal active. It is meant for event signals. A signal that is active stays active, with no error. |
| `signal_lights.dismiss_signal` | `name` | Turns off an active signal. It fails if the signal is not found or is not active. |
| `signal_lights.refresh` | none | Sends the current state to the lights and updates the entities. |
| `signal_lights.add_signal` | `name`, `color`, `trigger_type`, and the optional fields below | Adds a signal at the end of the list. |
| `signal_lights.update_signal` | `name`, and the fields to change | Changes only the fields that you give. |
| `signal_lights.remove_signal` | `name` | Removes the signal. |
| `signal_lights.reorder_signals` | `order` | Sets the order from a list of names. |

The optional fields of `add_signal` and `update_signal` are `trigger_mode`, `trigger_config`,
`template`, `duration` and `light_filter`. `update_signal` also takes `new_name`.

- `color` is a list of 3 numbers, `[R, G, B]`.
- `trigger_type` is `event` or `condition`.
- `trigger_mode` is `entity_equals`, `entity_on`, `numeric_threshold` or `template`. The
  default for `add_signal` is `template`.
- `trigger_config` holds `entity_id`, `state`, `threshold`, `direction` or `template`.
  [Triggers](../setup/triggers.md) lists the keys for each mode.
- `duration` is in seconds, from 0 to 86400.
- `light_filter` is a list of light entity IDs. An empty list means all lights.

## Light services

| Service | Fields | Result |
|---|---|---|
| `signal_lights.add_light` | `entity_id`, optional `brightness` (1 to 255, default 255) | Registers a light. |
| `signal_lights.remove_light` | `entity_id` | Removes a light. It fails if the light is not registered. |

## Settings services

| Service | Fields | Result |
|---|---|---|
| `signal_lights.configure_notifications` | `enabled`, optional `targets` | Sets the notifications. |
| `signal_lights.set_cycle_interval` | `cycle_interval_seconds` (0 to 300) | Sets the cycle interval. The value 0 stops cycling. |

## Errors

A service that fails raises an error with a message. These are the main causes:

- The signal name is empty, has more than 100 characters, or is not found. `dismiss_signal` also fails if the signal is not active.
- A signal with the same name exists.
- The trigger config is not valid, or the template does not parse.
- A limit is reached: 50 signals, 20 lights or 10 notify targets.
- A notify target does not have the form `notify.<name>`.
- A light is in another setup.
- A user that is not an admin saves a template trigger, or changes the template of a signal that uses one.
- No setup matches, or many setups exist and `config_entry_id` is missing.

## Example

```yaml
action: signal_lights.add_signal
data:
  name: Washer Done
  color: [0, 0, 255]
  trigger_type: event
  trigger_mode: entity_equals
  trigger_config:
    entity_id: sensor.washer_state
    state: "finished"
  duration: 300
```
