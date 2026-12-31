"""A signal whose trigger is already true when it is saved, against a real Home Assistant.

A condition signal turns on at the save. An event signal waits for a change to true.
"""

import time

import pytest
from conftest import HA_URL

FLOW_URL = f"{HA_URL}/api/config/config_entries/options/flow"
ENTITY = "binary_sensor.already_true"
TRIGGER = {"trigger_mode": "entity_on", "trigger_config": {"entity_id": ENTITY}}


@pytest.fixture
def name(ha, ws, unique_name):
    # Home Assistant answers before its start is complete, and the first results wait for that.
    deadline = time.monotonic() + 60
    while ha.get(f"{HA_URL}/api/config", timeout=15).json()["state"] != "RUNNING":
        assert time.monotonic() < deadline, "Home Assistant did not complete its start"
        time.sleep(0.5)
    r = ha.post(f"{HA_URL}/api/states/{ENTITY}", json={"state": "on"}, timeout=15)
    assert r.ok, r.text
    yield unique_name
    ws.call_service("signal_lights", "remove_signal", {"name": unique_name})
    ha.delete(f"{HA_URL}/api/states/{ENTITY}", timeout=15)


def _save(ws, service, **fields):
    result = ws.call_service("signal_lights", service, fields)
    assert result["success"], result


def _active(ws):
    return ws.get_signal_lights_config()[0]["active_signal_names"]


def test_add_and_change_of_the_trigger_type(ws, name):
    _save(ws, "add_signal", name=name, color=[1, 2, 3], trigger_type="event", duration=60, **TRIGGER)
    assert name not in _active(ws)
    _save(ws, "update_signal", name=name, trigger_type="condition")
    assert name in _active(ws)
    _save(ws, "update_signal", name=name, trigger_type="event")
    assert name not in _active(ws)


def test_options_flow(ha, ws, name):
    entry_id = ws.get_signal_lights_config()[0]["entry_id"]
    r = ha.post(FLOW_URL, json={"handler": entry_id}, timeout=15)
    url = f"{FLOW_URL}/{r.json()['flow_id']}"
    basics = {"name": name, "color": [1, 2, 3], "trigger_type": "condition", "trigger_mode": "entity_on"}
    for step in ({"action": "add_signal"}, basics, {"entity_id": ENTITY}):
        r = ha.post(url, json=step, timeout=15)
        assert r.status_code == 200, r.text
    assert r.json()["type"] == "create_entry", r.json()
    assert name in _active(ws)


def test_dismissed_signal_stays_off_when_other_data_changes(ws, name):
    """A save of another signal and a change of a light leave a dismissed signal off."""
    other = f"{name}_other"
    light = "light.already_true"
    _save(ws, "add_signal", name=name, color=[1, 2, 3], trigger_type="condition", **TRIGGER)
    assert name in _active(ws)
    _save(ws, "dismiss_signal", name=name)
    try:
        _save(ws, "add_signal", name=other, color=[3, 2, 1], trigger_type="event", duration=60, **TRIGGER)
        assert name not in _active(ws)
        _save(ws, "update_signal", name=other, color=[4, 5, 6])
        assert name not in _active(ws)
        _save(ws, "add_light", entity_id=light, brightness=100)
        assert name not in _active(ws)
        _save(ws, "remove_light", entity_id=light)
        assert name not in _active(ws)
    finally:
        ws.call_service("signal_lights", "remove_signal", {"name": other})
        ws.call_service("signal_lights", "remove_light", {"entity_id": light})
