---
title: Entities
summary: The sensors and the binary sensor that Signal Lights creates, and the attributes that you can read.
---

# Entities

Each setup creates 3 sensors and 1 binary sensor.

| Entity | State |
|---|---|
| Active Signal | The name of the signal on display, or `none`. |
| Active Color | The hex color of that signal, for example `#ff0000`. The value is `#000000` if none is active. |
| Queue Depth | The number of active signals. |
| Active (binary sensor) | On when any signal is active. |

The default entity IDs are `sensor.signal_lights_active_signal`,
`sensor.signal_lights_active_color`, `sensor.signal_lights_queue_depth` and
`binary_sensor.signal_lights_active`. A second setup gets other IDs.

The Active Signal sensor has the attribute `active_signal_names`. It is the list of the names
of all active signals in priority order.

If cycling is on and 2 or more signals are active, the entities show the signal that is on
display. They do not show the winner.

## Use in an automation

```yaml
triggers:
  - trigger: state
    entity_id: binary_sensor.signal_lights_active
    to: "on"
```

## Diagnostics

Download the diagnostics of the setup in **Settings**, **Devices & services**, **Signal
Lights**. The report has the lights, the signals, the names of the active signals and the
queue depth.
