---
title: Installation
summary: How to install Signal Lights with HACS or by hand, add it to Home Assistant and add the card.
---

# Installation

Signal Lights needs Home Assistant 2024.1 or newer. It has no other requirement.

## Install with HACS

Signal Lights is in the [HACS](https://hacs.xyz/) default list.

1. In HACS, search for **Signal Lights**.
2. Download Signal Lights.
3. Restart Home Assistant.

## Install by hand

1. Copy the folder `custom_components/signal_lights/` of the repository to the
   `config/custom_components/` folder of Home Assistant.
2. Restart Home Assistant.

## Add the integration

1. Go to **Settings**, **Devices & services**, **Add integration**.
2. Search for **Signal Lights**.
3. Enter a name. The default is `Signal Lights`.

You can add the integration more than once. Each setup has its own lights, signals and
notifications. See [Setups and settings](../reference/settings.md).

## Add the card

The integration registers the card for dashboards in storage mode. It shows in the card
picker.

1. Edit a dashboard and select **Add card**.
2. Search for **Signal Lights**.

If the dashboards use YAML mode, add this resource to the dashboard as a JavaScript module:

```yaml
url: /signal_lights/signal-lights-card.js
type: module
```

The card type is `custom:signal-lights-card`. Only an admin user can see the data in the
card. See [The card](../views/card.md).
