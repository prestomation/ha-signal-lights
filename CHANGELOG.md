# Changelog

## [1.4.0] - 2026-12-30

### Added
- **Number helpers in triggers.** A signal with the "Numeric above/below"
  trigger can now use a number helper, which is an `input_number` entity. You
  can select it in the card and in the settings of Signal Lights.

### Fixed
- **Signals that are already true.** If the trigger of a condition signal is
  already true, the signal now turns on when you save it and after a restart of
  Home Assistant. You can see a light turn on at a save or a restart.
- **Removed and changed signals.** If you remove, rename or change the trigger
  of an active signal, the lights now update at once. An event signal that you
  rename or give a new trigger turns off until its trigger changes to true.
- **Edits to active signals.** If you change the color, priority, light filter
  or duration of an active signal, the change now applies when you save. A new
  duration counts from the time when the signal turned on.
- **Unexpected event signals.** If the trigger of an event signal is already
  true, the signal now waits for the next change to true. Before, a new
  attribute value of its entity could turn it on after a save or a restart.
- **Confirmation before removal.** If you remove a light or a signal in the
  card, a dialog now names the item and asks you first. Before, one tap on the ✕
  button could remove it.
- **Extra sidebar notifications.** The list of notification targets in the card
  now omits the persistent notification target, which added a sidebar
  notification at each change. If you saved that target, clear it in the card.
- **Values in signal forms.** If you change the trigger mode, the forms now keep
  the trigger type and the duration. The form to add a signal also keeps the
  name and the color.

## [1.3.2] - 2026-11-02

### Fixed
- Downloading diagnostics for Signal Lights no longer triggers a Home Assistant
  warning about slow operations in the log.

## [1.3.1] - 2026-10-26

### Fixed
- Signals with a timeout (for example "someone came home") no longer light up
  when Home Assistant starts. They now light up only when the change occurs
  while Home Assistant is running.

## [1.3.0] - 2026-06-11

### Fixed
- Adding and editing signals was broken on recent Home Assistant releases —
  the Save and Add Signal buttons appeared to do nothing (#12, #13). Older
  Home Assistant versions were not affected.
- When saving a signal fails (for example a duplicate name or an incomplete
  trigger), the card now shows an error message instead of failing silently.
- Changing a signal's trigger (entity, state, or threshold) now takes effect
  immediately. Previously the signal kept firing on its old trigger until it
  was deleted and recreated.
- After saving or adding a signal or light, the card updates right away to
  show the change. Previously the edit panel stayed open showing old values.
- The entity selector in the card now always works. On some dashboards it
  appeared but could not be clicked or typed into, making it impossible to
  pick an entity (#12).
- Clearer messages when a form is submitted with a missing field (entity,
  state, name, or template).

## [1.2.0] - 2026-04-02

### Added
- **Signal cycling**: when multiple signals are active for the same light, the light automatically cycles through them in priority order. Default dwell time is 3 seconds; configurable via Settings → Integrations → Signal Lights → Configure → 🔄 Configure signal cycling.
- **Notifications list all active signals**: persistent and mobile notifications now show every active signal (one per line, highest priority first) instead of only the winner.

## [Unreleased] - 2026-03-20

### Added
- **Trigger modes**: Entity equals state, Entity is on, Numeric above/below, Template (advanced)
  - Friendly entity picker UI instead of raw templates for common use cases
  - Stores trigger_mode and trigger_config alongside generated template
- **Lovelace configuration card** (`signal-lights-card.js`)
  - Full configuration UI: add/remove lights and signals
  - Drag-to-reorder signals for priority management
  - Color swatches, trigger descriptions, type badges
  - Live status showing which signal is currently active
  - Inline add signal form with trigger mode selector
  - Notification configuration section
  - Auto-registered as a Lovelace resource
- **Reorder signals**: New `signal_lights.reorder_signals` service
  - Drag-to-reorder in the Lovelace card
  - "⬆️ Reorder signals" option in the options flow
  - Accepts a list of signal names in desired priority order
- **Persistent notifications**
  - Optional notifications when signals become active
  - HA sidebar persistent notifications (updates in place via stable tag)
  - Mobile app notify targets support
  - Auto-clear when all signals are dismissed
  - New `signal_lights.configure_notifications` service
  - Configurable via options flow and Lovelace card

### Changed
- Priority is now determined by position (sort_order) instead of a numeric priority field
  - Lower sort_order = higher priority
  - Auto-assigned on signal creation (appended to end)
  - Legacy `priority` field kept for backward compatibility but ignored for ordering
- Options flow updated with trigger mode selector (replaces raw template input)
- Options flow menu now includes reorder and notification configuration
- Sensor `active_signal` now exposes full config data in attributes for the Lovelace card
- Engine sorts active signals by sort_order only (not priority + sort_order)

### Fixed
- Sort order re-indexed after signal removal to prevent gaps

## [1.0.0] - 2026-03-20

### Added
- Initial release
- Priority queue signal engine with event and condition triggers
- Template-based signal activation via `async_track_template_result`
- Per-light brightness configuration
- Per-light signal filtering
- Sensor entities: active signal, active color, queue depth
- Binary sensor: active state
- Services: trigger_signal, dismiss_signal, refresh
- `.storage` JSON persistence for lights and signals
- Config flow with options flow
- Diagnostics support
- Unit tests for engine logic
- Docker-based integration tests
- CI workflows: HACS validation, lint, integration tests, release
