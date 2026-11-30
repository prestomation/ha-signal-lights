---
title: Lights
summary: How to register a light as a signal output, set its brightness and remove it.
---

# Lights

A light is a Home Assistant `light` entity that Signal Lights controls. Signal Lights shows
the color of the active signal on each registered light.

## Add a light

Use one of these ways:

- In the card, select **+** in the **Lights** section. Choose the light and set the
  brightness. Select **Add Light**.
- In the options flow, choose **Add a light**.
- Call the service `signal_lights.add_light`.

![The form to add a light, with Kitchen Lights and a brightness of 120](../../images/add-light-form.png)

The brightness is a number from 1 to 255. The default is 255. Signal Lights uses it each
time that the light shows a signal.

## Rules

- A setup has at most 20 lights.
- A light belongs to 1 setup. To move it, remove it from the first setup.
- Signal Lights turns off each registered light when no signal is active. Register only the
  lights that you want to use for signals.

## Remove a light

In the card, select **✕** on the row of the light and confirm. You can also use the options
flow or the service `signal_lights.remove_light`. After the removal, Signal Lights does not
control the light.
