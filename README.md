# Signal Lights

[![Integration Usage][integration-usage-shield]][integration-usage]

[![GitHub Downloads][downloads-shield]][releases]
[![GitHub Latest Downloads][downloads-latest-shield]][releases]
[![GitHub Release][releases-shield]][releases]
[![GitHub Release Date][release-date-shield]][releases]
[![GitHub Activity][commits-shield]][commits]
[![Coverage][coverage-shield]][coverage]
[![License][license-shield]](LICENSE)
[![hacs][hacsbadge]][hacs]
![Project Maintenance][maintenance-shield]
[![ko-fi][kofi-shield]][kofi]
[![HACS Validation][hacs-validation-shield]][hacs-validation]
[![Validate][validate-shield]][validate]
[![Tests][tests-shield]][tests]
[![HA Version][ha-version-shield]][ha-version]
[![Docs][docs-shield]][docs]

Signal Lights is a Home Assistant integration that keeps a priority list of colored light
signals. You register lights and define signals with a color and a trigger. Signal Lights
sets the color of the active signal with the highest priority on your lights. If no signal is
active, the lights turn off.

> 📖 **Full documentation** is at **<https://prestomation.github.io/ha-signal-lights/>**.
> The site is generated from `docs/`.

## Features at a glance

- A signal has a name, a color and a trigger. The trigger is an entity state, an entity that
  is on, a number limit or a template.
- An event signal shows for a set time, and a condition signal shows while its condition is true.
- The position in the list sets the priority. Drag a signal to reorder the list.
- A signal can apply to all lights or only to some lights.
- If many signals are active, the lights can cycle through them.
- Signal Lights can send a persistent notification and mobile notifications.
- The dashboard card sets up lights, signals and notifications. The options flow does the
  same work.
- Every action is a `signal_lights.*` service. Sensors show the active signal.

## Install

Signal Lights is in the [HACS](https://hacs.xyz/) default list.

1. In HACS, search for **Signal Lights**, or
   [open it in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=prestomation&repository=ha-signal-lights&category=integration).
2. Download Signal Lights and restart Home Assistant.
3. Go to **Settings**, **Devices & services**, **Add integration**, **Signal Lights**.

To install by hand, copy `custom_components/signal_lights/` to the `config/custom_components/`
folder and restart Home Assistant. The
[installation page](https://prestomation.github.io/ha-signal-lights/docs/guide/installation)
has the card steps.

## Example

This condition signal turns the lights red while the front door is open:

```yaml
name: Front Door Open
color: [255, 0, 0]
trigger_type: condition
trigger_mode: entity_equals
trigger_config:
  entity_id: binary_sensor.front_door
  state: "on"
```

## Learn more

- [Overview](https://prestomation.github.io/ha-signal-lights/docs/guide/overview)
- [Signals](https://prestomation.github.io/ha-signal-lights/docs/guide/signals) and
  [triggers](https://prestomation.github.io/ha-signal-lights/docs/guide/triggers)
- [Services](https://prestomation.github.io/ha-signal-lights/docs/guide/services)
- [Release notes](CHANGELOG.md)
- [Contributing](CONTRIBUTING.md)

## License

MIT. See [LICENSE](LICENSE).

[integration-usage-shield]: https://img.shields.io/badge/dynamic/json?color=41BDF5&logo=home-assistant&label=integration%20usage&suffix=%20installs&cacheSeconds=15600&url=https%3A%2F%2Fanalytics.home-assistant.io%2Fcustom_integrations.json&query=%24.signal_lights.total&style=for-the-badge
[integration-usage]: https://analytics.home-assistant.io/custom_integrations.json
[commits-shield]: https://img.shields.io/github/last-commit/prestomation/ha-signal-lights?style=for-the-badge
[commits]: https://github.com/prestomation/ha-signal-lights/commits/main
[hacs]: https://github.com/hacs/integration
[hacsbadge]: https://img.shields.io/badge/HACS-Default-41BDF5.svg?style=for-the-badge
[license-shield]: https://img.shields.io/github/license/prestomation/ha-signal-lights.svg?style=for-the-badge
[maintenance-shield]: https://img.shields.io/badge/Maintainers-%40prestomation-blue.svg?style=for-the-badge
[downloads-shield]: https://img.shields.io/github/downloads/prestomation/ha-signal-lights/total.svg?style=for-the-badge
[downloads-latest-shield]: https://img.shields.io/github/downloads-pre/prestomation/ha-signal-lights/latest/total?style=for-the-badge
[releases-shield]: https://img.shields.io/github/release/prestomation/ha-signal-lights.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/prestomation/ha-signal-lights?style=for-the-badge
[releases]: https://github.com/prestomation/ha-signal-lights/releases
[coverage]: https://htmlpreview.github.io/?https://github.com/prestomation/ha-signal-lights/blob/python-coverage-comment-action-data/htmlcov/index.html
[coverage-shield]: https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/prestomation/ha-signal-lights/python-coverage-comment-action-data/endpoint.json&style=for-the-badge
[hacs-validation-shield]: https://github.com/prestomation/ha-signal-lights/actions/workflows/hacs.yml/badge.svg
[hacs-validation]: https://github.com/prestomation/ha-signal-lights/actions/workflows/hacs.yml
[validate-shield]: https://github.com/prestomation/ha-signal-lights/actions/workflows/lint.yml/badge.svg
[validate]: https://github.com/prestomation/ha-signal-lights/actions/workflows/lint.yml
[tests-shield]: https://github.com/prestomation/ha-signal-lights/actions/workflows/integration.yml/badge.svg
[tests]: https://github.com/prestomation/ha-signal-lights/actions/workflows/integration.yml
[ha-version-shield]: https://img.shields.io/badge/Home%20Assistant-2024.1%2B-blue.svg?style=for-the-badge
[ha-version]: https://www.home-assistant.io/
[kofi-shield]: https://img.shields.io/badge/Ko--fi-donate-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white
[kofi]: https://ko-fi.com/prestomation
[docs-shield]: https://img.shields.io/badge/docs-website-03a9f4.svg?style=for-the-badge
[docs]: https://prestomation.github.io/ha-signal-lights/
