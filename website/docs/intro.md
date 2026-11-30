---
sidebar_position: 1
slug: /intro
title: Introduction
---

# Signal Lights

Signal Lights is a Home Assistant integration that keeps a priority list of colored light
signals. You register lights, and you define signals with a color and a trigger. The
integration shows the color of the active signal with the highest priority on your lights.

## Features

- **Signals.** A signal has a name, a color and a trigger. The trigger is a state, a number
  limit or a template.
- **Event and condition signals.** An event signal shows for a set time, and a condition
  signal shows while its condition is true.
- **Priority.** The first signal in the list that is active wins.
- **Light filter.** A signal can apply to all lights or to some lights.
- **Cycling.** If many signals are active, the lights can show each one after the other.
- **Notifications.** Signal Lights can send a persistent notification and a mobile
  notification.
- **Card, services and sensors.** The dashboard card sets up everything. Each action is also
  a service.

## Next steps

- Read the [overview](/docs/guide/overview).
- To see how the integration works inside, read the
  [architecture](/developer/architecture).
