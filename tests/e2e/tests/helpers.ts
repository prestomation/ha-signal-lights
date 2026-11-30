import { expect, type Locator, type Page } from '@playwright/test';
import { callService, getState, signalLights } from '../ha-ws';

/** The id of the seeded config entry (ha_config/.storage/core.config_entries). */
export const ENTRY_ID = '01JSIGNALLIGHTS0E2ESEED001';

/** The path of the dashboard that holds the card (tests/e2e/ha_config). */
export const DASHBOARD = '/signal-lights-e2e/signals';

/** A snapshot of the setup, from the admin websocket command. */
export interface Snapshot {
  entry_id: string;
  signals: Array<{ name: string; sort_order: number; color: number[]; trigger_type: string; trigger_mode: string; duration: number; light_filter: string[]; trigger_config: Record<string, unknown> }>;
  lights: Array<{ entity_id: string; brightness: number }>;
  notifications: { enabled: boolean; targets: string[] };
  active_signal: string;
  active_color: string;
  active_signal_names: string[];
  queue_depth: number;
  cycle_interval: number;
}

export async function snapshot(): Promise<Snapshot> {
  const entries = await signalLights<Snapshot[]>('config');
  if (!entries || entries.length === 0) throw new Error('signal_lights/config returned no entries');
  return entries[0];
}

/** Open the dashboard and return the card. */
export async function openCard(page: Page): Promise<Locator> {
  await page.goto(DASHBOARD);
  const card = page.locator('signal-lights-card');
  await expect(card).toBeVisible();
  // The card shows "Connecting..." until the first snapshot arrives.
  await expect(card.getByText('Connecting...')).toHaveCount(0);
  // The first snapshot is drawn when the rows are there. A spec starts from the seed.
  await expect(card.locator('.signal-row')).toHaveCount(4);
  return card;
}

/** The fields of a seeded signal that a spec can change. */
const SEED_SIGNALS: Record<string, Record<string, unknown>> = {
  'Front door open': { color: [255, 0, 0], trigger_type: 'condition', trigger_mode: 'entity_on', trigger_config: { entity_id: 'input_boolean.front_door' } },
  'Package arrived': { color: [0, 0, 255], trigger_type: 'event', trigger_mode: 'entity_on', trigger_config: { entity_id: 'input_boolean.package' }, duration: 60 },
  'Low battery': { color: [255, 165, 0], trigger_type: 'condition', trigger_mode: 'numeric_threshold', trigger_config: { entity_id: 'input_number.battery', threshold: 20, direction: 'below' } },
  'Washer done': { color: [0, 255, 0], trigger_type: 'event', trigger_mode: 'template', trigger_config: { template: '{{ false }}' }, template: '{{ false }}', duration: 30 },
};

/** Put the seeded data back: the same signals, lights and settings as the seed file. */
export async function resetSetup(): Promise<void> {
  const snap = await snapshot();
  const keep = new Set(Object.keys(SEED_SIGNALS));
  for (const s of snap.signals) {
    if (!keep.has(s.name)) await callService('signal_lights', 'remove_signal', { name: s.name });
  }
  const seedLights = new Set(['light.bed_light', 'light.ceiling_lights']);
  for (const l of snap.lights) {
    if (!seedLights.has(l.entity_id)) await callService('signal_lights', 'remove_light', { entity_id: l.entity_id });
  }
  // A spec can change a signal, so each seeded signal gets its seed values back.
  for (const name of keep) {
    await callService('signal_lights', 'update_signal', { name, light_filter: [], ...SEED_SIGNALS[name] });
  }
  await callService('signal_lights', 'reorder_signals', { order: ['Front door open', 'Package arrived', 'Low battery', 'Washer done'] });
  await callService('signal_lights', 'configure_notifications', { enabled: false, targets: [] });
  await callService('signal_lights', 'set_cycle_interval', { cycle_interval_seconds: 0 });
  for (const s of (await snapshot()).active_signal_names) {
    await callService('signal_lights', 'dismiss_signal', { name: s });
  }
  // A condition signal can become active again, so wait until the setup is quiet.
  await expect.poll(async () => (await snapshot()).active_signal_names, { timeout: 10_000 }).toEqual([]);
}

/** Choose an entity in a real `ha-entity-picker` by its friendly name. */
export async function pickEntity(page: Page, picker: Locator, friendlyName: string): Promise<void> {
  await picker.click();
  // The row has the name and the type of the entity. A name can be the start of another name.
  const exact = new RegExp(`^\\s*${friendlyName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s`);
  await page.locator('ha-combo-box-item', { hasText: exact }).first().click();
  await expect(picker).toContainText(friendlyName);
}

/**
 * Fill an input and check that the value stays. The card draws a form again when a
 * snapshot arrives or when the entity picker closes, and a draw resets the fields,
 * so a single `fill` can be lost.
 */
export async function fillStable(input: Locator, value: string): Promise<void> {
  await expect(async () => {
    await input.fill(value);
    await expect(input).toHaveValue(value, { timeout: 500 });
  }).toPass({ timeout: 10_000 });
}

/** A signal row of the card, by the name of the signal. */
export function signalRow(card: Locator, name: string): Locator {
  return card.locator(`.signal-row[data-name="${name}"]`);
}

/** The status text at the top of the card. */
export function statusText(card: Locator): Locator {
  return card.locator('.status-text');
}

/** Wait until a light has the state and, if given, the color. */
export async function expectLight(entityId: string, state: 'on' | 'off', rgb?: number[]): Promise<void> {
  await expect
    .poll(async () => {
      const s = await getState(entityId);
      return s ? { state: s.state, rgb: s.state === 'on' ? s.attributes.rgb_color : undefined } : null;
    }, { timeout: 15_000, intervals: [250, 500] })
    .toEqual(rgb ? { state, rgb } : expect.objectContaining({ state }));
}

export { callService, getState, signalLights };
