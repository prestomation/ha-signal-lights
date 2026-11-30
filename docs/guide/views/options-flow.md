---
title: Options flow
summary: The actions of the options flow of Signal Lights, and how it differs from the card.
---

# Options flow

The options flow does the same work as the card in forms of Home Assistant. Go to **Settings**,
**Devices & services**, **Signal Lights**, **Configure**.

The first step shows the lights and the signals of the setup. Choose one action:

| Action | Result |
|---|---|
| Add a light | Choose a light and set its brightness. |
| Add a signal | Set the name, color, trigger type and trigger mode. Then fill in the trigger. |
| Remove a light | Choose a light to remove. Shown if a light exists. |
| Remove a signal | Choose a signal to remove. Shown if a signal exists. |
| Reorder signals | Choose a signal and its new position. Position 1 is the highest priority. |
| Configure notifications | Turn notifications on or off and set the notify targets. |
| Configure cycling | Set the cycle interval in seconds. The value 0 stops cycling. |

The trigger step of a signal also has the duration for an event signal and the light filter.
The card has no light filter field, so use this step to set it.

The options flow is a plain Home Assistant form. It has no drag to reorder and no color
preview. Use the [card](card.md) for those.
