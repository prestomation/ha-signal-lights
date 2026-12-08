---
title: Notifications
summary: How Signal Lights sends a persistent notification and mobile notifications, and when it clears them.
---

# Notifications

Signal Lights can send a notification when signals are active. Notifications are off by
default.

![The notifications section with notifications on and 1 target](../../images/notifications-section.png)

## What is sent

The message lists the names of all active signals, 1 name on each line, in priority order.
Signal Lights sends it again when the list of active names changes.

- **Sidebar.** A persistent notification titled `Signal Lights`. Each setup has 1
  notification, and a new message replaces the old one.
- **Mobile.** A message to each notify target that you choose. It has the same title and a
  tag, so the mobile app replaces the old message.

When no signal is active, Signal Lights dismisses the persistent notification. It sends the
message `clear_notification` to each target.

## Set up

- In the card, use the **Notifications** section.
- In the options flow, choose **Configure notifications**.
- Call the service `signal_lights.configure_notifications`.

A target has the form `notify.<name>`, such as `notify.mobile_app_phone`, and a setup has at
most 10 targets. The service call fails if a target does not match the form. If stored data
holds such a target, Signal Lights skips it and writes a warning to the log.

The card does not list `notify.persistent_notification`. Signal Lights makes the sidebar
notification by itself. This target adds 1 more notification for each change.
