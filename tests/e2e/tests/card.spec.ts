/**
 * The card against a real Home Assistant: what it shows, and what the signals do to the
 * lights. The seed (ha_config/.storage) has 2 lights and 4 signals.
 */
import { test, expect } from '@playwright/test';
import { callService, expectLight, openCard, resetSetup, signalRow, snapshot, statusText } from './helpers';

test.beforeEach(async () => {
  await callService('input_boolean', 'turn_off', { entity_id: ['input_boolean.front_door', 'input_boolean.package'] });
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 80 });
  await resetSetup();
});

test('shows the lights, the signals in priority order and no active signal', async ({ page }) => {
  const card = await openCard(page);
  await expect(card.locator('h3', { hasText: 'Lights' })).toBeVisible();
  await expect(card.locator('.light-row')).toHaveCount(2);
  await expect(card.locator('.light-row', { hasText: 'light.bed_light' })).toContainText('Brightness: 200');
  await expect(card.locator('.signal-row')).toHaveText([
    /#1 Front door open[\s\S]*condition · input_boolean\.front_door is on/,
    /#2 Package arrived[\s\S]*event · input_boolean\.package is on/,
    /#3 Low battery[\s\S]*condition · input_number\.battery < 20/,
    /#4 Washer done[\s\S]*event · Template/,
  ]);
  await expect(statusText(card)).toHaveText('No active signal');
});

test('a condition signal sets the color of the lights and clears them', async ({ page }) => {
  const card = await openCard(page);
  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.front_door' });
  await expect(statusText(card)).toHaveText('Front door open');
  await expectLight('light.bed_light', 'on', [255, 0, 0]);
  await expectLight('light.ceiling_lights', 'on', [255, 0, 0]);
  expect((await snapshot()).active_color).toBe('#ff0000');

  await callService('input_boolean', 'turn_off', { entity_id: 'input_boolean.front_door' });
  await expect(statusText(card)).toHaveText('No active signal');
  await expectLight('light.bed_light', 'off');
});

test('the signal first in the list wins and the card shows the queue', async ({ page }) => {
  const card = await openCard(page);
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 10 });
  await expect(statusText(card)).toHaveText('Low battery');
  await expectLight('light.bed_light', 'on', [255, 165, 0]);

  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.front_door' });
  await expect(statusText(card)).toHaveText('Front door open');
  await expect(card.locator('.queue-badge')).toHaveText('2 in queue');
  await expect(signalRow(card, 'Front door open')).toHaveClass(/signal-active/);
  await expect(signalRow(card, 'Low battery')).toHaveClass(/signal-active/);
  await expectLight('light.bed_light', 'on', [255, 0, 0]);
});

test('an event signal starts with the trigger button and ends with the dismiss button', async ({ page }) => {
  const card = await openCard(page);
  await signalRow(card, 'Washer done').locator('.btn-trigger').click();
  await expect(statusText(card)).toHaveText('Washer done');
  await expectLight('light.bed_light', 'on', [0, 255, 0]);
  // The trigger button gives way to the dismiss button.
  await expect(signalRow(card, 'Washer done').locator('.btn-trigger')).toHaveCount(0);

  await signalRow(card, 'Washer done').locator('.btn-dismiss').click();
  await expect(statusText(card)).toHaveText('No active signal');
  await expectLight('light.bed_light', 'off');
});

test('an event signal fires when its entity changes and not before', async ({ page }) => {
  const card = await openCard(page);
  await expect(statusText(card)).toHaveText('No active signal');
  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.package' });
  await expect(statusText(card)).toHaveText('Package arrived');
  await expectLight('light.bed_light', 'on', [0, 0, 255]);
});

test('a light filter keeps a signal off the other lights', async ({ page }) => {
  await callService('signal_lights', 'update_signal', { name: 'Front door open', light_filter: ['light.bed_light'] });
  const card = await openCard(page);
  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.front_door' });
  await expect(statusText(card)).toHaveText('Front door open');
  await expectLight('light.bed_light', 'on', [255, 0, 0]);
  await expectLight('light.ceiling_lights', 'off');
});

test.describe('a user who is not an admin', () => {
  test.use({ storageState: './.auth/sam.json' });

  test('sees an error and no data', async ({ page }) => {
    await page.goto('/signal-lights-e2e/signals');
    const card = page.locator('signal-lights-card');
    await expect(card.locator('.error-text')).toHaveText('Admin access required to use this card.');
    await expect(card.locator('.signal-row')).toHaveCount(0);
    // None of the buttons that change data are there.
    await expect(card.locator('#sl-add-light-btn, #sl-add-signal-btn, .btn-trigger, .btn-edit, .btn-remove')).toHaveCount(0);
  });
});
