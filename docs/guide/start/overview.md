---
title: Overview
summary: What Signal Lights does, the parts that it has and how the lights get a color.
---

# Overview

Signal Lights is a Home Assistant integration. It supports a priority list of signals. Each
signal has a color and a trigger. The integration sets the color of the active signal with
the highest priority on the lights that you register.

## The parts

- **Lights.** A light is a Home Assistant `light` entity. Each light has a brightness that
  Signal Lights uses when it shows a signal.
- **Signals.** A signal has a name, a color, a trigger and a place in the list.
- **Priority.** The first signal in the list has the highest priority.
- **Card.** The dashboard card sets up lights, signals and notifications.
- **Services and sensors.** Each action is a `signal_lights.*` service. The sensors show the
  active signal.

## How a light gets its color

1. A trigger becomes true. The signal is now active.
2. The integration finds the active signals that apply to the light.
3. The signal that is first in the list wins. The light shows its color.
4. If no signal is active, the light turns off.

An event signal turns off when its duration ends, and a condition signal turns off when its
condition is false. You can also dismiss an active signal by hand.
