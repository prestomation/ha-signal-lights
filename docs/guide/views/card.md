---
title: The card
summary: What the dashboard card shows, how to use its sections and how to set its options.
---

# The card

The Signal Lights card shows the state of a setup and sets up lights, signals and
notifications. Add it from the card picker. See [Installation](../start/installation.md).

Only an admin user can use the card. For another user, the card shows an error text and no
data.

![The card with 2 lights, 4 signals and no active signal](../../images/card-overview.png)

## Status

The top of the card shows the active signal. If 2 or more signals are active, it shows the
count in the queue. If cycling is on, it shows a cycle mark. The card updates when the state
changes. You do not need to reload it.

## Lights section

The section lists each registered light with its brightness. Select **+** to add a light.
Select **✕** to remove one. The card asks you to confirm before it removes a light. See
[Lights](../setup/lights.md).

## Signals section

The section lists the signals in priority order. Each row has a color swatch, the name and
the trigger.

- Drag the handle to reorder the signals.
- Select the trigger button on an event signal that is not active to start it.
- Select the dismiss button on an active signal to turn it off.
- Select the pencil button to change a signal. Select **Save** to keep the change.
  The form has the same fields as the form to add a signal.
- Select **✕** to remove a signal. The card asks you to confirm before it removes a signal.
- Select **+** to add a signal.

See [Signals](../setup/signals.md) and [Triggers](../setup/triggers.md).

![The form to change the signal Low battery](../../images/edit-signal-form.png)

## Notifications section

Turn on **Enable notifications** and choose the notify targets. Select **Save**. See
[Notifications](notifications.md).

## Card options

Open the card editor to set these options:

| Option | Use |
|---|---|
| Title | The title of the card. The default is `Signal Lights`. |
| Setup | The setup to show. The editor shows this option when many setups exist. |
| Cycle between signals | Turns cycling on or off. |
| Dwell time | The seconds for each signal in cycling, from 1 to 300. |

![The card editor in the dashboard editor, with cycling on](../../images/card-editor.png)

In YAML, the options are `title`, `config_entry_id` and `cycle_interval_seconds`:

```yaml
type: custom:signal-lights-card
title: Signal Lights
config_entry_id: 01J0EXAMPLEENTRYID000000
```

When you change the cycling options in the editor, the card calls the service
`signal_lights.set_cycle_interval` at once.

## Errors

If a change fails, the card shows the error message for 5 seconds. A duplicate name and an
incomplete trigger are two causes.
