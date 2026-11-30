---
title: Card
summary: How the dashboard card and its editor read state and change the setup.
implements:
  - custom_components/signal_lights/frontend/signal-lights-card.js
  - custom_components/signal_lights/frontend/signal-lights-utils.js
related: [store-services]
source_hash: ae1d137ab287
---

# Card

The card is plain JavaScript in 1 file, with 1 helper file. It sets up lights, signals and
notifications on a dashboard.

## Goals

- **G1. No manual setup.** The integration registers the card resource. The card shows in the
  card picker.
- **G2. Live state.** The card subscribes to `signal_lights/subscribe`. It does not read
  entity states.
- **G3. Same actions as the services.** Each change is a `signal_lights.*` service call.
- **G4. Safe text.** The card escapes each value that it puts in HTML.

## Non-goals

- A translation layer. All text in the card is English.
- A build step. The file ships as it is.

## Design

### Elements

The file defines `signal-lights-card` and `signal-lights-card-editor`. The card type is
`custom:signal-lights-card`.

### Card options

| Option | Use |
|---|---|
| `title` | The title of the card. The default is `Signal Lights`. |
| `config_entry_id` | The setup to show. Set it when many setups exist. |
| `cycle_interval_seconds` | The cycle time. The editor writes it. 0 turns cycling off. |

The editor also calls `set_cycle_interval` when the user changes the cycle options.

### Sections

The card has 3 sections: lights, signals and notifications. Each section has a form for the
add action. A signal row has a color swatch, the trigger text and buttons. An event signal
that is not active has a trigger button. An active signal has a dismiss button. Each row has
edit and remove buttons. A drag handle reorders the signals and calls `reorder_signals`.

### Data

The card gets a snapshot from the websocket subscription. A change of the options
subscribes again. The card draws again on each snapshot. A service error shows in a message
for 5 seconds. If the subscription fails, the card shows the error text in place of the
sections.

## Trade-offs

- **Admin-only data.** The websocket commands need an admin user, so a non-admin user sees the
  error text and no data.
- **No build step.** The file is long. The vitest tests load it in jsdom.

## One-way doors

- The card type and the option names.
- The static path `/signal_lights/signal-lights-card.js`.
