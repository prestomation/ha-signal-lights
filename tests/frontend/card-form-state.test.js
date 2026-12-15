/**
 * The forms keep the fields that a user typed when the trigger mode changes, and the
 * notification list leaves out the notify service of the sidebar.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { FakeHass, makeSnapshot, makeSignal, mountCard, flush } from './helpers/fake-hass.js';

afterEach(() => {
  document.body.innerHTML = '';
});

function setValue(root, selector, value) {
  const el = root.querySelector(selector);
  el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function changeSelect(root, selector, value) {
  const el = root.querySelector(selector);
  el.value = value;
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('add signal form', () => {
  it('keeps the name, color, trigger type and duration when the trigger mode changes', async () => {
    const card = await mountCard(new FakeHass(makeSnapshot()));
    card.shadowRoot.getElementById('sl-add-signal-btn').click();
    const form = card.shadowRoot.getElementById('sl-add-signal-form');

    setValue(form, '#sl-sig-name', 'Guest in the house');
    setValue(form, '#sl-sig-color-r', '0');
    setValue(form, '#sl-sig-color-g', '255');
    setValue(form, '#sl-sig-color-b', '128');
    changeSelect(form, '#sl-sig-trigger-type', 'event');
    setValue(form, '#sl-sig-duration', '45');
    changeSelect(form, '#sl-sig-trigger-mode', 'numeric_threshold');

    expect(form.querySelector('#sl-sig-trigger-mode').value).toBe('numeric_threshold');
    expect(form.querySelector('#sl-sig-name').value).toBe('Guest in the house');
    expect(form.querySelector('#sl-sig-color-r').value).toBe('0');
    expect(form.querySelector('#sl-sig-color-g').value).toBe('255');
    expect(form.querySelector('#sl-sig-color-b').value).toBe('128');
    expect(form.querySelector('#sl-sig-color-preview').style.background).toContain('rgb(0, 255, 128)');
    expect(form.querySelector('#sl-sig-trigger-type').value).toBe('event');
    expect(form.querySelector('#sl-sig-duration').value).toBe('45');
    expect(form.querySelector('#sl-sig-duration-row').style.display).toBe('block');
  });

  it('starts with the default fields when the form opens again', async () => {
    const card = await mountCard(new FakeHass(makeSnapshot()));
    const button = card.shadowRoot.getElementById('sl-add-signal-btn');
    button.click();
    const form = card.shadowRoot.getElementById('sl-add-signal-form');
    setValue(form, '#sl-sig-name', 'Draft');
    changeSelect(form, '#sl-sig-trigger-mode', 'template');
    button.click();
    button.click();

    expect(form.querySelector('#sl-sig-name').value).toBe('');
    expect(form.querySelector('#sl-sig-color-r').value).toBe('255');
    expect(form.querySelector('#sl-sig-duration-row').style.display).toBe('none');
  });
});

describe('edit signal form', () => {
  it('keeps the trigger type and the duration when the trigger mode changes', async () => {
    const hass = new FakeHass(makeSnapshot({ signals: [makeSignal({ duration: 0 })] }));
    const card = await mountCard(hass);
    card.shadowRoot.querySelector('.btn-edit').click();
    await flush();
    const form = card.shadowRoot.querySelector('.edit-signal-form-container');

    changeSelect(form, '#sl-edit-sig-trigger-type', 'event');
    setValue(form, '#sl-edit-sig-duration', '90');
    changeSelect(form, '#sl-edit-sig-trigger-mode', 'template');

    expect(form.querySelector('#sl-edit-sig-trigger-type').value).toBe('event');
    expect(form.querySelector('#sl-edit-sig-duration').value).toBe('90');
    expect(form.querySelector('#sl-edit-sig-duration-row').style.display).toBe('block');
  });
});

describe('notification targets', () => {
  const services = (extra = {}) => ({ notify: { mobile_app_phone: {}, persistent_notification: {}, ...extra } });

  it('leaves out notify.persistent_notification', async () => {
    const hass = new FakeHass(makeSnapshot());
    hass.services = services();
    const card = await mountCard(hass);
    const values = [...card.shadowRoot.querySelectorAll('#sl-notif-targets input[type="checkbox"]')].map((c) => c.value);
    expect(values).toEqual(['notify.mobile_app_phone']);
  });

  it('shows notify.persistent_notification when it is a saved target', async () => {
    const hass = new FakeHass(makeSnapshot({ notifications: { enabled: true, targets: ['notify.persistent_notification'] } }));
    hass.services = services();
    const card = await mountCard(hass);
    const boxes = [...card.shadowRoot.querySelectorAll('#sl-notif-targets input[type="checkbox"]')];
    const saved = boxes.find((c) => c.value === 'notify.persistent_notification');
    expect(saved.checked).toBe(true);
  });
});
