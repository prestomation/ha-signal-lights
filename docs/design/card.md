---
title: Card
summary: How the dashboard card and its editor read state and change the setup.
implements:
  - custom_components/signal_lights/frontend/signal-lights-card.js
  - custom_components/signal_lights/frontend/signal-lights-utils.js
related: [store-services]
source_hash: ef7099ba37c0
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
- A build step. The file is used as it is.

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
add action. A signal row shows a color swatch and the trigger text. It has edit and remove
buttons, a trigger button for an event signal that is not active, and a dismiss button for an
active signal. A drag handle reorders the signals and calls `reorder_signals`.

A change of the trigger mode draws a form again. The form to add a signal keeps the name, the
color, the trigger type and the duration. The form to change a signal keeps the same fields.
The notifications section lists the notify services of Home Assistant. It leaves out
`notify.persistent_notification` unless the setup has it as a target.

### Confirm dialog

A click on the remove button of a light or a signal opens a confirm dialog, and the card calls
the service only after the user confirms. The dialog has the role `alertdialog` and names the
item. Cancel has the focus and Tab stays inside the dialog. Escape or a click outside the
dialog cancels, and the focus returns to the remove button. A new snapshot does not close
the dialog. The text of the dialog is in 1 table, `_CONFIRM_TEXT`. The dismiss button and the
Cancel button of a form ask for no confirmation.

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
