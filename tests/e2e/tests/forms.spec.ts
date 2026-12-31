/**
 * The forms of the card against a real Home Assistant, with the real `ha-entity-picker`.
 * Each spec checks the card and the stored data.
 */
import { test, expect } from '@playwright/test';
import { withWs } from '../ha-ws';
import { callService, ENTRY_ID, expectLight, getState, openCard, pickEntity, resetSetup, signalRow, signalLights, snapshot, statusText } from './helpers';

test.beforeEach(async () => {
  await callService('input_boolean', 'turn_off', { entity_id: ['input_boolean.front_door', 'input_boolean.package'] });
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 80 });
  await resetSetup();
});

test('adds a light with a brightness', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-light-btn').click();
  await pickEntity(page, card.locator('#sl-new-light-entity'), 'Kitchen Lights');
  await card.locator('#sl-new-light-brightness').fill('120');
  await expect(card.locator('#sl-brightness-val')).toHaveText('120');
  await card.locator('#sl-add-light-submit').click();

  await expect(card.locator('.light-row', { hasText: 'light.kitchen_lights' })).toContainText('Brightness: 120');
  expect((await snapshot()).lights).toContainEqual({ entity_id: 'light.kitchen_lights', brightness: 120 });

  // The new light shows the signal at its own brightness.
  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.front_door' });
  await expect.poll(async () => (await getState('light.kitchen_lights'))?.attributes.brightness).toBe(120);
});

test('adds a signal with an entity trigger', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-signal-btn').click();
  await card.locator('#sl-sig-trigger-mode').selectOption('entity_on');
  await card.locator('#sl-sig-name').fill('Guest in the house');
  await card.locator('#sl-sig-color-r').fill('0');
  await card.locator('#sl-sig-color-g').fill('255');
  await card.locator('#sl-sig-color-b').fill('255');
  await pickEntity(page, card.locator('#sl-sig-entity'), 'Package');
  await card.locator('#sl-add-signal-submit').click();

  const row = signalRow(card, 'Guest in the house');
  await expect(row).toContainText('#5 Guest in the house');
  await expect(row).toContainText('condition · input_boolean.package is on');
  const added = (await snapshot()).signals.find((s) => s.name === 'Guest in the house');
  expect(added).toMatchObject({
    color: [0, 255, 255],
    trigger_type: 'condition',
    trigger_mode: 'entity_on',
    trigger_config: { entity_id: 'input_boolean.package' },
  });

  // Home Assistant tracks the template that the card made, so the signal works.
  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.package' });
  await expect.poll(async () => (await snapshot()).active_signal_names).toContain('Guest in the house');
});

test('a condition signal that is true when it is saved turns on', async ({ page }) => {
  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.package' });
  // The seed has an event signal for the same helper. Dismiss it, so only the new signal is on.
  await expect.poll(async () => (await snapshot()).active_signal_names).toEqual(['Package arrived']);
  await callService('signal_lights', 'dismiss_signal', { name: 'Package arrived' });

  const card = await openCard(page);
  await expect(statusText(card)).toHaveText('No active signal');
  await card.locator('#sl-add-signal-btn').click();
  await card.locator('#sl-sig-trigger-mode').selectOption('entity_on');
  await card.locator('#sl-sig-name').fill('Guest in the house');
  await pickEntity(page, card.locator('#sl-sig-entity'), 'Package');
  await card.locator('#sl-add-signal-submit').click();

  await expect(statusText(card)).toHaveText('Guest in the house');
  await expectLight('light.bed_light', 'on', [255, 0, 0]);
  expect((await snapshot()).active_signal_names).toEqual(['Guest in the house']);
});

test('adds a signal with a numeric trigger and a duration', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-signal-btn').click();
  await card.locator('#sl-sig-trigger-mode').selectOption('numeric_threshold');
  await card.locator('#sl-sig-name').fill('Hot battery');
  await card.locator('#sl-sig-trigger-type').selectOption('event');
  await pickEntity(page, card.locator('#sl-sig-entity'), 'Outside Temperature');
  await card.locator('#sl-sig-threshold').fill('90');
  await card.locator('#sl-sig-direction').selectOption('above');
  await card.locator('#sl-sig-duration').fill('45');
  await card.locator('#sl-add-signal-submit').click();

  await expect(signalRow(card, 'Hot battery')).toContainText('event · sensor.outside_temperature > 90');
  expect((await snapshot()).signals.find((s) => s.name === 'Hot battery')).toMatchObject({
    trigger_type: 'event',
    trigger_mode: 'numeric_threshold',
    trigger_config: { entity_id: 'sensor.outside_temperature', threshold: 90, direction: 'above' },
    duration: 45,
  });
});

test('a numeric trigger takes a number helper and a decimal threshold', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-signal-btn').click();
  await card.locator('#sl-sig-trigger-mode').selectOption('numeric_threshold');
  await card.locator('#sl-sig-name').fill('Cold house');

  // The numeric mode lists sensors and number helpers. The front door is an input_boolean.
  await card.locator('#sl-sig-entity').click();
  const rows = page.locator('ha-combo-box-item');
  await expect(rows.filter({ hasText: 'Outside Temperature' }).first()).toBeVisible();
  await expect(rows.filter({ hasText: 'Front door' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('ha-generic-picker wa-input')).toHaveCount(0);

  await pickEntity(page, card.locator('#sl-sig-entity'), 'Heating limit');
  await card.locator('#sl-sig-threshold').fill('90.5');
  await card.locator('#sl-add-signal-submit').click();
  const row = signalRow(card, 'Cold house');
  await expect(row).toContainText('condition · input_number.heating_limit > 90.5');
  expect((await snapshot()).signals.find((s) => s.name === 'Cold house')).toMatchObject({
    trigger_mode: 'numeric_threshold',
    trigger_config: { entity_id: 'input_number.heating_limit', threshold: 90.5, direction: 'above' },
  });

  await callService('input_number', 'set_value', { entity_id: 'input_number.heating_limit', value: 90.6 });
  await expect(statusText(card)).toHaveText('Cold house');
  await callService('input_number', 'set_value', { entity_id: 'input_number.heating_limit', value: 90.4 });
  await expect(statusText(card)).not.toHaveText('Cold house');

  // The form to change a signal keeps the helper and takes the other direction.
  await row.locator('.btn-edit').click();
  await expect(card.locator('#sl-edit-sig-entity')).toContainText('Heating limit');
  await expect(card.locator('#sl-edit-sig-threshold')).toHaveValue('90.5');
  await card.locator('#sl-edit-sig-direction').selectOption('below');
  await card.locator('#sl-edit-sig-save').click();
  await expect(row).toContainText('input_number.heating_limit < 90.5');
  await callService('input_number', 'set_value', { entity_id: 'input_number.heating_limit', value: 20.5 });
  await expect(statusText(card)).toHaveText('Cold house');
});

test('shows the error of a service when a signal name exists', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-signal-btn').click();
  await card.locator('#sl-sig-trigger-mode').selectOption('template');
  await card.locator('#sl-sig-name').fill('Low battery');
  await card.locator('#sl-sig-template').fill('{{ true }}');
  await card.locator('#sl-add-signal-submit').click();
  await expect(card.locator('#sl-error-toast')).toContainText("A signal named 'Low battery' already exists");
  expect((await snapshot()).signals).toHaveLength(4);
});

test('a change of the trigger takes effect at once', async ({ page }) => {
  const card = await openCard(page);
  await signalRow(card, 'Low battery').locator('.btn-edit').click();
  await card.locator('#sl-edit-sig-threshold').fill('30');
  await card.locator('#sl-edit-sig-color-g').fill('100');
  await card.locator('#sl-edit-sig-save').click();

  await expect(signalRow(card, 'Low battery')).toContainText('input_number.battery < 30');
  expect((await snapshot()).signals.find((s) => s.name === 'Low battery')).toMatchObject({
    color: [255, 100, 0],
    trigger_config: { entity_id: 'input_number.battery', threshold: 30, direction: 'below' },
  });
  // 25 is below the new limit and above the old one.
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 25 });
  await expect(statusText(card)).toHaveText('Low battery');
});

test('a new color of an active signal goes to the light at once', async ({ page }) => {
  const card = await openCard(page);
  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.front_door' });
  await expect(statusText(card)).toHaveText('Front door open');
  await expectLight('light.bed_light', 'on', [255, 0, 0]);

  await signalRow(card, 'Front door open').locator('.btn-edit').click();
  await card.locator('#sl-edit-sig-color-r').fill('0');
  await card.locator('#sl-edit-sig-color-b').fill('255');
  await card.locator('#sl-edit-sig-save').click();

  await expectLight('light.bed_light', 'on', [0, 0, 255]);
  expect(await snapshot()).toMatchObject({ active_signal: 'Front door open', active_color: '#0000ff' });
});

test('a drag changes the priority', async ({ page }) => {
  const card = await openCard(page);
  await signalRow(card, 'Washer done').locator('.drag-handle').dragTo(signalRow(card, 'Front door open'));
  await expect(card.locator('.signal-row .item-name')).toHaveText([
    /#1 Washer done/,
    /#2 Front door open/,
    /#3 Package arrived/,
    /#4 Low battery/,
  ]);
  expect((await snapshot()).signals.map((s) => s.name)).toEqual(['Washer done', 'Front door open', 'Package arrived', 'Low battery']);
});

test('notifications go to the sidebar and clear with the signals', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-notif-enabled').check();
  await card.locator('#sl-notif-save').click();
  await expect.poll(async () => (await snapshot()).notifications).toEqual({ enabled: true, targets: [] });

  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.front_door' });
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 5 });
  await expect(card.locator('.queue-badge')).toHaveText('2 in queue');
  // The setup has 1 notification. It lists each active signal, the first signal first.
  const ours = async () => {
    const all = await withWs('admin', (ws) =>
      ws.call<Array<{ notification_id: string; message: string }>>({ type: 'persistent_notification/get' }),
    );
    return all.filter((n) => n.notification_id === `signal_lights_${ENTRY_ID}`).map((n) => n.message);
  };
  await expect.poll(ours).toEqual(['Front door open\nLow battery']);

  await callService('input_boolean', 'turn_off', { entity_id: 'input_boolean.front_door' });
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 80 });
  await expect.poll(ours).toEqual([]);
});

test('the editor turns on cycling and the lights show each signal', async ({ page }) => {
  await openCard(page);
  // Build the editor of the card inside the page of Home Assistant, as the dashboard editor does.
  await page.evaluate(async () => {
    const ha = document.querySelector('home-assistant') as any;
    const editor = document.createElement('signal-lights-card-editor') as any;
    editor.id = 'e2e-editor';
    editor.setConfig({ type: 'custom:signal-lights-card' });
    editor.hass = ha.hass;
    document.body.appendChild(editor);
  });
  const editor = page.locator('#e2e-editor');
  await editor.locator('input[name="cycle_enabled"]').check();
  await editor.locator('input[name="cycle_interval_seconds"]').fill('2');
  await editor.locator('input[name="cycle_interval_seconds"]').dispatchEvent('change');
  await expect.poll(async () => (await snapshot()).cycle_interval).toBe(2);

  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.front_door' });
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 5 });
  // The lights go from red to orange and back.
  const seen = new Set<string>();
  await expect
    .poll(async () => {
      seen.add(JSON.stringify((await getState('light.bed_light'))?.attributes.rgb_color));
      return seen.size;
    }, { timeout: 15_000, intervals: [500] })
    .toBeGreaterThanOrEqual(2);
  expect([...seen]).toEqual(expect.arrayContaining(['[255,0,0]', '[255,165,0]']));
  await signalLights('config');
});

test('a change of the trigger mode keeps the other fields of the add form', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-signal-btn').click();
  await card.locator('#sl-sig-name').fill('Guest in the house');
  await card.locator('#sl-sig-color-r').fill('0');
  await card.locator('#sl-sig-color-g').fill('255');
  await card.locator('#sl-sig-color-b').fill('255');
  await card.locator('#sl-sig-trigger-type').selectOption('event');
  await card.locator('#sl-sig-duration').fill('45');
  await card.locator('#sl-sig-trigger-mode').selectOption('entity_on');

  await expect(card.locator('#sl-sig-name')).toHaveValue('Guest in the house');
  await expect(card.locator('#sl-sig-color-r')).toHaveValue('0');
  await expect(card.locator('#sl-sig-color-g')).toHaveValue('255');
  await expect(card.locator('#sl-sig-color-b')).toHaveValue('255');
  await expect(card.locator('#sl-sig-trigger-type')).toHaveValue('event');
  await expect(card.locator('#sl-sig-duration')).toHaveValue('45');
  await expect(card.locator('#sl-sig-duration-row')).toBeVisible();

  await pickEntity(page, card.locator('#sl-sig-entity'), 'Package');
  await card.locator('#sl-add-signal-submit').click();
  await expect(signalRow(card, 'Guest in the house')).toContainText('event · input_boolean.package is on');
  expect((await snapshot()).signals.find((s) => s.name === 'Guest in the house')).toMatchObject({
    color: [0, 255, 255],
    trigger_type: 'event',
    duration: 45,
  });
});

test('a threshold typed after the entity pick stays', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-signal-btn').click();
  await card.locator('#sl-sig-trigger-mode').selectOption('numeric_threshold');
  await card.locator('#sl-sig-name').fill('Hot outside');
  await pickEntity(page, card.locator('#sl-sig-entity'), 'Outside Temperature');
  await card.locator('#sl-sig-threshold').fill('90');
  await page.waitForTimeout(1500);
  await expect(card.locator('#sl-sig-threshold')).toHaveValue('90');
  await card.locator('#sl-add-signal-submit').click();
  await expect(signalRow(card, 'Hot outside')).toContainText('sensor.outside_temperature > 90');
});

test('the target list leaves out the notify service of the sidebar', async ({ page }) => {
  const card = await openCard(page);
  // The card reads the notify services from Home Assistant.
  const services = await page.evaluate(() => {
    const hass = (document.querySelector('home-assistant') as any).hass;
    return Object.keys(hass.services.notify || {});
  });
  expect(services).toContain('persistent_notification');
  await expect(card.locator('#sl-notif-enabled')).toBeVisible();
  await expect(card.locator('#sl-notif-targets input[value="notify.persistent_notification"]')).toHaveCount(0);
  await expect(card.locator('#sl-notif-targets-text, #sl-notif-targets')).not.toContainText('persistent_notification');
});
