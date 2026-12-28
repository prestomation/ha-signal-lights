"""Tests of the first template result: at a save, at a reload and at the start.

The coordinator runs in a real Home Assistant core, with the real template tracker. The
light services are the only part that is replaced.

Run with: python -m pytest tests/unit/test_first_result.py -v
"""

from __future__ import annotations

import asyncio
from types import SimpleNamespace
from unittest.mock import MagicMock

from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers import frame

from custom_components.signal_lights.coordinator import SignalLightsCoordinator

DOOR = "input_boolean.door"
OTHER = "input_boolean.other"


def _signal(name: str = "Door", entity_id: str = DOOR, **fields) -> dict:
    return {
        "name": name,
        "color": [255, 0, 0],
        "trigger_type": "condition",
        "template": f"{{{{ is_state('{entity_id}', 'on') }}}}",
        "duration": 60,
        **fields,
    }


class Setup:
    """A coordinator with a store that a test can change."""

    def __init__(self, hass: HomeAssistant, signals: list[dict]) -> None:
        self.hass = hass
        self.signals = signals
        store = MagicMock()
        self.lights = [{"entity_id": "light.desk", "brightness": 255}]
        store.get_lights.side_effect = lambda: self.lights
        store.get_signals.side_effect = lambda: self.signals
        store.get_notification_config.return_value = {"enabled": False, "targets": []}
        entry = SimpleNamespace(entry_id="abc", title="Signal Lights", options={})
        self.coord = SignalLightsCoordinator(hass, entry, store)
        self.light_calls: list[str] = []
        hass.services.async_register(
            "light", "turn_on", lambda call: self.light_calls.append("on")
        )
        hass.services.async_register(
            "light", "turn_off", lambda call: self.light_calls.append("off")
        )

    async def save(self, *signals: dict) -> None:
        """Store the signals and reload, as each service and the options flow do."""
        self.signals = list(signals)
        await self.coord.async_reload_config()
        await self.hass.async_block_till_done()

    async def set_state(self, entity_id: str, state: str, **attributes) -> None:
        self.hass.states.async_set(entity_id, state, attributes)
        await self.hass.async_block_till_done()

    @property
    def active(self) -> list[str]:
        return [a.signal.name for a in self.coord.engine.get_active_signals()]


def run(tmp_path, scenario, signals=(), state=CoreState.running, door="on") -> None:
    """Run *scenario* with a setup that holds *signals*."""

    async def main() -> None:
        hass = HomeAssistant(str(tmp_path))
        if hasattr(frame, "async_setup"):  # not in an old Home Assistant
            frame.async_setup(hass)
        hass.set_state(state)
        if door is not None:
            hass.states.async_set(DOOR, door)
        hass.states.async_set(OTHER, "off")
        setup = Setup(hass, list(signals))
        await setup.coord.async_setup()
        await hass.async_block_till_done()
        try:
            await scenario(setup)
        finally:
            await setup.coord.async_shutdown()
            await hass.async_stop(force=True)

    asyncio.run(main())


def test_added_condition_that_is_true_is_active(tmp_path):
    async def scenario(s: Setup) -> None:
        await s.save(_signal())
        assert s.active == ["Door"]
        assert s.coord.data["active_signal"] == "Door"
        assert s.light_calls[-1] == "on"
        await s.set_state(DOOR, "off")
        assert s.active == []

    run(tmp_path, scenario)


def test_added_event_that_is_true_waits_for_a_change_to_true(tmp_path):
    async def scenario(s: Setup) -> None:
        await s.save(_signal(trigger_type="event"))
        assert s.active == []
        # A change that leaves the result true is not a change to true.
        await s.set_state(DOOR, "on", battery=90)
        assert s.active == []
        await s.set_state(DOOR, "off")
        await s.set_state(DOOR, "on")
        assert s.active == ["Door"]

    run(tmp_path, scenario)


def test_update_reads_the_new_trigger(tmp_path):
    async def scenario(s: Setup) -> None:
        assert s.active == ["Door"]
        await s.save(_signal(entity_id=OTHER))
        assert s.active == []
        await s.save(_signal())
        assert s.active == ["Door"]

    run(tmp_path, scenario, [_signal()])


def test_rename_and_remove_leave_no_old_name(tmp_path):
    async def scenario(s: Setup) -> None:
        await s.save(_signal("Front door"))
        assert s.active == ["Front door"]
        await s.save()
        assert s.active == []

    run(tmp_path, scenario, [_signal()])


def test_event_to_condition_has_no_end(tmp_path):
    async def scenario(s: Setup) -> None:
        await s.set_state(DOOR, "on")
        assert s.active == ["Door"]
        await s.save(_signal())
        assert s.active == ["Door"]
        assert s.coord.engine.get_active_signals()[0].expires_at is None

    run(tmp_path, scenario, [_signal(trigger_type="event")], door="off")


def test_condition_to_event_turns_off(tmp_path):
    async def scenario(s: Setup) -> None:
        assert s.active == ["Door"]
        await s.save(_signal(trigger_type="event"))
        assert s.active == []

    run(tmp_path, scenario, [_signal()])


def test_save_of_another_signal_keeps_a_dismissed_signal_off(tmp_path):
    async def scenario(s: Setup) -> None:
        await s.coord.async_dismiss_signal("Door")
        await s.save(_signal(color=[0, 0, 255]), _signal("Other", OTHER))
        assert s.active == []
        await s.set_state(DOOR, "off")
        await s.set_state(DOOR, "on")
        assert s.active == ["Door"]

    run(tmp_path, scenario, [_signal()])


def test_change_of_a_light_keeps_a_dismissed_signal_off(tmp_path):
    async def scenario(s: Setup) -> None:
        await s.coord.async_dismiss_signal("Door")
        s.lights = [*s.lights, {"entity_id": "light.shelf", "brightness": 100}]
        for _ in range(2):  # more than 1 save must not turn it on
            await s.save(_signal())
            assert s.active == []
        # A change that leaves the result true does not turn it on.
        await s.set_state(DOOR, "on", battery=90)
        assert s.active == []

    run(tmp_path, scenario, [_signal()])


def test_save_of_another_signal_keeps_a_running_event_on(tmp_path):
    async def scenario(s: Setup) -> None:
        await s.set_state(DOOR, "on")
        end = s.coord.engine.get_active_signals()[0].expires_at
        await s.save(_signal(trigger_type="event"), _signal("Other", OTHER))
        assert [a.expires_at for a in s.coord.engine.get_active_signals()] == [end]

    run(tmp_path, scenario, [_signal(trigger_type="event")], door="off")


def test_setup_in_a_running_home_assistant_reads_the_conditions(tmp_path):
    async def scenario(s: Setup) -> None:
        assert s.active == ["Door"]
        assert s.light_calls == ["on"]

    run(tmp_path, scenario, [_signal(), _signal("Event", trigger_type="event")])


def test_start_reads_the_conditions_when_home_assistant_has_started(tmp_path):
    """An entity that loads late must not turn on a signal, so the read waits for the start."""

    async def scenario(s: Setup) -> None:
        assert s.active == []
        s.hass.set_state(CoreState.running)
        s.hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
        await s.hass.async_block_till_done()
        assert s.active == ["Door"]
        assert s.light_calls == ["on"]
        # The event signal has the state of the start, so an attribute does not fire it.
        await s.set_state(DOOR, "on", battery=90)
        assert s.active == ["Door"]

    run(
        tmp_path,
        scenario,
        [_signal(), _signal("Event", trigger_type="event")],
        state=CoreState.not_running,
    )


def test_a_change_during_the_start_applies_at_once_to_a_condition(tmp_path):
    async def scenario(s: Setup) -> None:
        await s.set_state(DOOR, "on")
        assert s.active == ["Door"]

    run(
        tmp_path,
        scenario,
        [_signal(), _signal("Event", trigger_type="event")],
        state=CoreState.not_running,
        door="off",
    )
