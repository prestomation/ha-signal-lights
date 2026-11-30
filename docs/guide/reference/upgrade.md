---
title: Upgrade
summary: How to update Signal Lights and what to know about changes between versions.
---

# Upgrade

## Update

1. In HACS, open Signal Lights and download the new version.
2. Restart Home Assistant.

The card updates with the integration. If a dashboard shows the old card, reload the browser
page.

Your lights, signals and notification settings stay. Signal Lights stores them in the
`.storage` folder.

## Changes that you can notice

- **Version 1.3.1.** Event signals become active only for a change that occurs after Home
  Assistant has started.
- **Version 1.2.0.** Cycling shows each active signal after the other, 3 seconds for each by default.
  Set the interval to 0 to stop cycling. Notifications list all active signals.
- **Older setups.** The position in the list sets the priority. A numeric priority field
  that an older setup has is ignored and removed when the data loads.

The [release notes](https://prestomation.github.io/ha-signal-lights/docs/release-notes) list every change.
