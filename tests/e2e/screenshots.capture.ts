/**
 * The guide images of Signal Lights.
 *
 * Not part of the e2e suite: the file name does not match *.spec.ts. The docs build runs
 * it through ci/capture-docs.sh (config: screenshots.config.ts). Each image here is
 * listed in docs/image-manifest.json and shown by a guide page. A spec under tests/
 * asserts on each surface that a shot shows.
 *
 * Each image is the real card in a real Home Assistant, in the seeded state. The card
 * has no dates and no random values, so the same UI gives the same pixels.
 *
 *   KEEP_UP=1 bash ci/capture-docs.sh /tmp/shots     # all captures
 *   cd tests/e2e && SHOT_DIR=/tmp/shots npx playwright test --config=screenshots.config.ts
 */
import { test, expect, type Locator, type Page } from '@playwright/test';
import { withWs } from './ha-ws';
import {
  callService,
  fillStable,
  openCard,
  pickEntity,
  resetSetup,
  signalRow,
  statusText,
} from './tests/helpers';
import { docShot } from './shots';

test.beforeEach(async () => {
  await callService('input_boolean', 'turn_off', { entity_id: ['input_boolean.front_door', 'input_boolean.package'] });
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 80 });
  await resetSetup();
});

/**
 * The clip of the card, without the page of Home Assistant around it.
 *
 * It is a clip of a page shot and not an element shot. An element shot of a tall card
 * draws the sticky header of Home Assistant over the card. The viewport is tall enough
 * for the largest card (a form open), so the clip needs no scroll.
 */
async function cardClip(page: Page, card: Locator): Promise<{ x: number; y: number; width: number; height: number }> {
  await page.mouse.move(0, 0);
  // Let the layout settle: a draw of the card after a snapshot can move a row.
  await page.waitForTimeout(400);
  const box = await card.boundingBox();
  const viewport = page.viewportSize();
  if (!box || !viewport) throw new Error('the card has no box');
  // The header of Home Assistant is 56 px high and fixed.
  if (box.y < 56 || box.y + box.height > viewport.height) {
    throw new Error(`the card does not fit the viewport: y ${box.y}, height ${box.height}`);
  }
  return box;
}

test('the card in its seeded state', async ({ page }) => {
  const card = await openCard(page);
  await docShot(page, 'card-overview', { clip: await cardClip(page, card) });
});

test('2 active signals', async ({ page }) => {
  const card = await openCard(page);
  await callService('input_number', 'set_value', { entity_id: 'input_number.battery', value: 10 });
  await callService('input_boolean', 'turn_on', { entity_id: 'input_boolean.front_door' });
  await expect(statusText(card)).toHaveText('Front door open');
  await expect(card.locator('.queue-badge')).toHaveText('2 in queue');
  await docShot(page, 'card-active-signals', { clip: await cardClip(page, card) });
});

test('the form to add a light', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-light-btn').click();
  await pickEntity(page, card.locator('#sl-new-light-entity'), 'Kitchen Lights');
  await card.locator('#sl-new-light-brightness').fill('120');
  await expect(card.locator('#sl-brightness-val')).toHaveText('120');
  await docShot(page, 'add-light-form', { clip: await cardClip(page, card) });
});

test('the form to add a signal with an entity trigger', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-signal-btn').click();
  // A change of the trigger mode draws the form again, so set the mode first.
  await card.locator('#sl-sig-trigger-mode').selectOption('entity_on');
  await card.locator('#sl-sig-name').fill('Guest in the house');
  await card.locator('#sl-sig-color-r').fill('0');
  await card.locator('#sl-sig-color-g').fill('255');
  await card.locator('#sl-sig-color-b').fill('255');
  await pickEntity(page, card.locator('#sl-sig-entity'), 'Package');
  await docShot(page, 'add-signal-entity', { clip: await cardClip(page, card) });
});

test('the form to add a signal with a numeric trigger', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-add-signal-btn').click();
  await card.locator('#sl-sig-trigger-mode').selectOption('numeric_threshold');
  await card.locator('#sl-sig-name').fill('Hot outside');
  await card.locator('#sl-sig-trigger-type').selectOption('event');
  await pickEntity(page, card.locator('#sl-sig-entity'), 'Outside Temperature');
  await fillStable(card.locator('#sl-sig-threshold'), '90');
  await fillStable(card.locator('#sl-sig-duration'), '120');
  await docShot(page, 'add-signal-numeric', { clip: await cardClip(page, card) });
});

test('the form to change a signal', async ({ page }) => {
  const card = await openCard(page);
  await signalRow(card, 'Low battery').locator('.btn-edit').click();
  await expect(card.locator('#sl-edit-sig-save')).toBeVisible();
  await docShot(page, 'edit-signal-form', { clip: await cardClip(page, card) });
});

test('the notifications section', async ({ page }) => {
  const card = await openCard(page);
  await card.locator('#sl-notif-enabled').check();
  await card.locator('#sl-notif-targets input[value="notify.send_message"]').check();
  const section = card.locator('#sl-notifications-section');
  await section.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(400);
  await docShot(page, 'notifications-section', { element: section });
});

test('the card editor in the dashboard editor', async ({ page }) => {
  // The dashboard of the e2e config is in YAML mode, which the editor cannot change.
  // This one is in storage mode.
  await withWs('admin', async (ws) => {
    await ws.call({ type: 'lovelace/dashboards/create', url_path: 'sl-editor-shots', mode: 'storage', title: 'Editor shots', icon: 'mdi:traffic-light', show_in_sidebar: false, require_admin: false });
  }).catch(() => undefined);
  await withWs('admin', (ws) =>
    ws.call({ type: 'lovelace/config/save', url_path: 'sl-editor-shots', config: { views: [{ title: 'Home', path: 'home', cards: [{ type: 'custom:signal-lights-card' }] }] } }),
  );
  // The dialog is a page shot, so it uses the normal height.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/sl-editor-shots/home');
  await expect(page.locator('signal-lights-card')).toBeVisible();
  await page.getByRole('button', { name: 'Edit dashboard' }).click();
  await page.locator('hui-card-options').getByRole('button', { name: 'Edit' }).first().click();
  const editor = page.locator('signal-lights-card-editor');
  await expect(editor).toBeVisible();
  await editor.locator('input[name="cycle_enabled"]').check();
  await expect(editor.locator('input[name="cycle_interval_seconds"]')).toBeVisible();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  await docShot(page, 'card-editor');
});
