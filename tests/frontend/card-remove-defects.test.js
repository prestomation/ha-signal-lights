/**
 * Reproduction tests for the two-tap remove buttons.
 * Each test fails on the two-tap code and passes with the confirm dialog.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { FakeHass, makeSnapshot, mountCard, flush } from './helpers/fake-hass.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

const removeCalls = (hass) =>
  hass.serviceCalls.filter((c) => c.service === 'remove_signal' || c.service === 'remove_light');

describe('defect 1: the 3 second timer', () => {
  it.each([
    ['.signal-row .btn-remove'],
    ['.light-row .btn-remove'],
  ])('does not throw after 3 s and does not leave an armed button (%s)', async (selector) => {
    const errors = [];
    const onError = (e) => errors.push(e);
    process.on('uncaughtException', onError);
    const hass = new FakeHass(makeSnapshot());
    const card = await mountCard(hass);
    const btn = card.shadowRoot.querySelector(selector);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    btn.click();
    try {
      vi.advanceTimersByTime(3100);
    } catch (e) {
      errors.push(e);
    }
    process.off('uncaughtException', onError);
    expect(errors).toEqual([]);
    expect(btn.textContent).not.toBe('⚠️');
  });
});

describe('defect 2: a data push between two taps', () => {
  it.each([
    ['.signal-row .btn-remove'],
    ['.light-row .btn-remove'],
  ])('one tap never removes, also after a data push (%s)', async (selector) => {
    const hass = new FakeHass(makeSnapshot());
    const card = await mountCard(hass);
    card.shadowRoot.querySelector(selector).click();
    await flush();
    hass.pushUpdate(); // the card draws a fresh ✕ button
    await flush();
    card.shadowRoot.querySelector(selector).click();
    await flush();
    expect(removeCalls(hass)).toHaveLength(0);
  });
});
