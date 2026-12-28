---
title: Triggers
summary: The 4 trigger modes, the template that each one builds, and the rules for values and errors.
---

# Triggers

The trigger of a signal is a Home Assistant template. Home Assistant tracks the template.
When its result changes, Signal Lights updates the signal.

## Trigger modes

| Mode | Fields | True when |
|---|---|---|
| Entity equals state | Entity, state | The entity has the state. |
| Entity is on | Entity | The entity state is `on`. |
| Numeric above/below | Entity, threshold, direction | The number of the entity is above or below the threshold. |
| Template (advanced) | Template | The template result is true. |

For the first 3 modes, Signal Lights builds the template. You do not write it.

![The form to add an event signal with a numeric trigger](../../images/add-signal-numeric.png)

## Rules for the values

- The numeric trigger offers sensors and number helpers. A number helper is an
  `input_number` entity. The threshold can be a decimal, such as `20.5`.
- An entity ID uses lower case letters, digits and the `_` sign, in the form `domain.name`.
- A state must not hold a quote, a brace or a slash.
- For a threshold, the state of the entity is read as a number. A state that is not a number
  counts as 0. An entity that is unavailable is thus below a threshold of 20.
- Only an admin user can save a template trigger or change the template of a signal that
  uses one, but a call from an automation has no user and passes.

A template result is true if it is a number that is not 0. It is also true if it is the text
`true`, `on`, `yes` or `1` in any case.

## Errors

- If a template does not parse, Signal Lights skips the signal and writes an error to the
  log.
- If a template fails while it runs, a condition signal turns off and an event signal does
  not change. Signal Lights writes a warning to the log.
- If an entity does not exist when you save the signal, Signal Lights writes a warning. The
  signal is saved.

## Examples

A condition signal that is active while the front door is open:

```yaml
name: Front Door Open
color: [255, 0, 0]
trigger_type: condition
trigger_mode: entity_equals
trigger_config:
  entity_id: binary_sensor.front_door
  state: "on"
```

An event signal that shows for 60 seconds when a person arrives:

```yaml
name: Person A Home
color: [255, 0, 255]
trigger_type: event
trigger_mode: entity_equals
trigger_config:
  entity_id: person.a
  state: "home"
duration: 60
```

A condition signal that is active while a battery is low:

```yaml
name: Low Battery
color: [255, 165, 0]
trigger_type: condition
trigger_mode: numeric_threshold
trigger_config:
  entity_id: sensor.device_battery
  threshold: 20
  direction: below
```

A template trigger:

```yaml
trigger_mode: template
template: "{{ states('sensor.x') | int > 5 }}"
```
