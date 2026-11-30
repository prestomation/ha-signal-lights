---
title: Setups and settings
summary: Multiple setups, the cycle interval, the limits and where Signal Lights stores its data.
---

# Setups and settings

## Setups

You can add the integration more than once. Each setup has its own lights, signals,
notifications and cycle interval. Each setup creates its own entities. A light can belong to
1 setup only.

If many setups exist, name the setup in each service call with `config_entry_id`. Set
**Setup** in the card editor to choose the setup that a card shows.

## Settings

| Setting | Default | Where to set it |
|---|---|---|
| Cycle interval | 3 seconds | The card editor, the options flow or `signal_lights.set_cycle_interval`. |
| Notifications | Off | The card, the options flow or `signal_lights.configure_notifications`. |
| Brightness of a light | 255 | When you add the light. |

## Limits

| Item | Limit for each setup |
|---|---|
| Signals | 50 |
| Lights | 20 |
| Notify targets | 10 |
| Signal name | 100 characters |

## Data

Signal Lights stores the lights, the signals and the notification settings in the Home
Assistant folder `.storage`, in a file for each setup. The cycle interval is an option of the
setup.

Signal Lights checks the active signals again every 30 seconds. This ends an event signal
whose time is over. An event signal can stay on for up to 30 seconds after its duration.
