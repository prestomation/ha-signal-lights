/**
 * The confirm dialog for "Remove light" and "Remove signal".
 * Rule: every destructive action asks first, through one dialog.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { FakeHass, makeSnapshot, mountCard, flush } from './helpers/fake-hass.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const SELECTORS = {
  signal: '.signal-row .btn-remove',
  light: '.light-row .btn-remove',
};
const dialog = () => document.querySelector('[role="alertdialog"]');
const removeCalls = (hass) =>
  hass.serviceCalls.filter((c) => c.service === 'remove_signal' || c.service === 'remove_light');
const key = (k, opts = {}) =>
  document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...opts }));

async function open(kind) {
  const hass = new FakeHass(makeSnapshot());
  const card = await mountCard(hass);
  card.shadowRoot.querySelector(SELECTORS[kind]).click();
  await flush();
  return { hass, card };
}

describe.each(['signal', 'light'])('confirm dialog for remove %s', (kind) => {
  it('is an alertdialog that names the item and describes itself', async () => {
    await open(kind);
    const d = dialog();
    expect(d).toBeTruthy();
    expect(d.getAttribute('aria-modal')).toBe('true');
    const title = document.getElementById(d.getAttribute('aria-labelledby'));
    const body = document.getElementById(d.getAttribute('aria-describedby'));
    expect(title.textContent).toContain(kind === 'signal' ? 'Door open' : 'light.desk');
    expect(body.textContent).toContain('cannot be undone');
  });

  it('puts an action word on the confirm button, not "OK" or "Yes"', async () => {
    await open(kind);
    expect(document.querySelector('.sl-confirm-ok').textContent).toBe(`Remove ${kind}`);
  });

  it('gives the keyboard to Cancel and removes nothing yet', async () => {
    const { hass } = await open(kind);
    expect(document.activeElement).toBe(document.querySelector('.sl-confirm-cancel'));
    expect(removeCalls(hass)).toHaveLength(0);
  });

  it('keeps Tab and Shift+Tab inside the dialog', async () => {
    await open(kind);
    const cancel = document.querySelector('.sl-confirm-cancel');
    const ok = document.querySelector('.sl-confirm-ok');
    key('Tab');
    expect(document.activeElement).toBe(ok);
    key('Tab');
    expect(document.activeElement).toBe(cancel);
    key('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(ok);
  });

  it('cancels on Escape and returns the focus to the ✕ button', async () => {
    const { hass, card } = await open(kind);
    key('Escape');
    expect(dialog()).toBeNull();
    expect(removeCalls(hass)).toHaveLength(0);
    expect(card.shadowRoot.activeElement).toBe(card.shadowRoot.querySelector(SELECTORS[kind]));
  });

  it('cancels on a tap outside the dialog', async () => {
    const { hass } = await open(kind);
    document.querySelector('.sl-confirm-scrim').click();
    expect(dialog()).toBeNull();
    expect(removeCalls(hass)).toHaveLength(0);
  });

  it('cancels on the Cancel button', async () => {
    const { hass } = await open(kind);
    document.querySelector('.sl-confirm-cancel').click();
    expect(dialog()).toBeNull();
    expect(removeCalls(hass)).toHaveLength(0);
  });

  it('stays open and removes nothing when a data push redraws the list', async () => {
    const { hass, card } = await open(kind);
    hass.pushUpdate();
    await flush();
    expect(dialog()).toBeTruthy();
    key('Escape');
    expect(card.shadowRoot.activeElement).toBe(card.shadowRoot.querySelector(SELECTORS[kind]));
    expect(removeCalls(hass)).toHaveLength(0);
  });

  it('removes only after the confirm button, once', async () => {
    const { hass } = await open(kind);
    document.querySelector('.sl-confirm-ok').click();
    await flush();
    expect(dialog()).toBeNull();
    expect(removeCalls(hass)).toHaveLength(1);
    expect(removeCalls(hass)[0].service).toBe(kind === 'signal' ? 'remove_signal' : 'remove_light');
  });

  it('closes the dialog when the card leaves the page', async () => {
    const { card } = await open(kind);
    card.remove();
    expect(dialog()).toBeNull();
  });
});

describe('buttons that stay without a confirm', () => {
  it('Dismiss signal acts at once', async () => {
    const hass = new FakeHass(makeSnapshot({
      active_signal: 'Door open',
      active_signal_names: ['Door open'],
      is_active: true,
    }));
    const card = await mountCard(hass);
    card.shadowRoot.querySelector('.btn-dismiss').click();
    await flush();
    expect(dialog()).toBeNull();
    expect(hass.serviceCalls.find((c) => c.service === 'dismiss_signal')).toBeTruthy();
  });
});
