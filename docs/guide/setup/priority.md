---
title: Priority, cycling and dismiss
summary: How Signal Lights picks the signal for each light, how to reorder signals and how cycling and dismiss work.
---

# Priority, cycling and dismiss

## Priority

The position of a signal in the list is its priority. The first signal has the highest
priority. A new signal goes to the end of the list.

To change the order:

- In the card, drag a signal by its handle.
- In the options flow, choose **Reorder signals**. The options flow needs 2 or more signals.
- Call the service `signal_lights.reorder_signals` with the list of names.

![The card with 2 active signals, and Front door open first](../../images/card-active-signals.png)

## The winner for each light

Signal Lights finds the active signals that apply to a light. The first one in the list
wins. The light shows its color at the brightness of the light. If no signal applies, the
light turns off.

A signal with a light filter applies only to the lights in the filter. A signal with an
empty filter applies to all lights. Each light has its own winner, so the lights can show different colors.

## Cycling

If cycling is on and 2 or more signals are active, the lights show the active signals one
after the other, in priority order. Each signal shows for the cycle interval, which is 3
seconds by default.

A light that the shown signal does not apply to keeps its own winner.

To set the interval:

- In the card editor, turn on **Cycle between signals when multiple are active**. Set the
  dwell time from 1 to 300 seconds. Turn the option off to stop cycling.
- In the options flow, choose the cycling step.
- Call the service `signal_lights.set_cycle_interval`. The value 0 stops cycling.

When cycling is on, the sensors show the signal on display.

## Trigger a signal

An event signal that is not active has a trigger button in the card. The service
`signal_lights.trigger_signal` does the same. The signal stays active for its duration.

## Dismiss a signal

An active signal has a dismiss button in the card. The service `signal_lights.dismiss_signal`
does the same. The signal turns off at once and the next signal takes over.

A dismissed signal turns on again when its trigger changes to true.
