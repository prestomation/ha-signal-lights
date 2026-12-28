"""Tests of the numeric step in the options flow.

Run with: python -m pytest tests/unit/test_config_flow.py -v
"""

from __future__ import annotations

import asyncio
from unittest.mock import patch

import pytest
import voluptuous as vol

from custom_components.signal_lights.config_flow import SignalLightsOptionsFlow


def _numeric_schema() -> vol.Schema:
    """The form schema of the numeric step, for a setup that has no lights."""
    flow = SignalLightsOptionsFlow()
    with (
        patch.object(flow, "_get_store", return_value=None),
        patch.object(flow, "async_show_form", side_effect=lambda **kwargs: kwargs),
    ):
        return asyncio.run(flow.async_step_trigger_numeric())["data_schema"]


@pytest.mark.parametrize("entity_id", ["sensor.temperature", "input_number.limit"])
@pytest.mark.parametrize("direction", ["above", "below"])
def test_numeric_step_takes_sensors_and_number_helpers(entity_id, direction):
    data = {"entity_id": entity_id, "threshold": 20.5, "direction": direction}
    assert _numeric_schema()(data) == data


@pytest.mark.parametrize(
    "entity_id", ["input_boolean.guest", "binary_sensor.garage", "number.volume", "counter.visits"]
)
def test_numeric_step_rejects_other_domains(entity_id):
    with pytest.raises(vol.Invalid):
        _numeric_schema()({"entity_id": entity_id, "threshold": 20, "direction": "above"})
