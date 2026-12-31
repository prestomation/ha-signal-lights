---
title: Signals
summary: What a signal is, which fields it has, and how an event signal differs from a condition signal.
---

# Signals

A signal links a color to a trigger. When the trigger is true, the signal is active. The
active signal with the highest priority sets the color of the lights.

## Fields of a signal

| Field | Value |
|---|---|
| Name | A unique name of 1 to 100 characters. |
| Color | 3 numbers for red, green and blue. Each is from 0 to 255. |
| Trigger type | `event` or `condition`. |
| Trigger mode | How the trigger is set. See [Triggers](triggers.md). |
| Duration | The seconds that an event signal stays active. |
| Light filter | The lights that the signal applies to. An empty list means all lights. |

A setup has at most 50 signals, and a new signal goes to the end of the list with the
lowest priority. See [Priority, cycling and dismiss](priority.md).

![The form to add a signal that uses an entity trigger](../../images/add-signal-entity.png)

## Event signals

An event signal becomes active when its trigger changes to true. It stays active for its
duration. Then it turns off. If the duration is 0, the signal does not expire. Dismiss it to
turn it off.

After it ends, the signal becomes active again when the trigger changes to true again.

You can change the duration of a signal that is active. The new duration counts from the time
when the signal became active. The signal turns off at once if that time is over.

## Condition signals

A condition signal is active while its trigger is true. It turns off when the trigger
changes to false. The duration has no effect.

## Trigger that is already true

If the trigger is already true when you save a signal, a condition signal becomes active at
once. An event signal waits until its trigger changes to true again. The same rule applies when
you change the trigger or the type of a signal. A save that changes other fields leaves a
dismissed signal off.

## At start

Home Assistant sets many entities when it starts. Event signals become active only for a
change that occurs after Home Assistant has started, and condition signals do not wait for it.
A condition signal whose trigger is true but does not change becomes active when the start is
complete.

## Add, change and remove a signal

- In the card, select **+** in the **Signals** section. Use the pencil button to change a
  signal and the **✕** button to remove it.
- In the options flow, choose **Add a signal** or **Remove a signal**.
- Call the services `signal_lights.add_signal`, `signal_lights.update_signal` and
  `signal_lights.remove_signal`.

Signal Lights checks the trigger and the template when you save. If the check fails, the card
shows the error. The service call fails with the same message. The card has no field for the
light filter. Set it in the options flow or with a service.
