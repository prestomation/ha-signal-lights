/**
 * Scan test for the rule "every destructive action asks first, through the
 * confirm dialog". A call of a remove, delete, discard or clear service in the
 * card must sit inside a `_confirmDestructive(` call.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(process.cwd(), 'custom_components/signal_lights');
const card = readFileSync(resolve(ROOT, 'frontend/signal-lights-card.js'), 'utf8');
const services = readFileSync(resolve(ROOT, 'services.yaml'), 'utf8');

const DESTRUCTIVE = /^(remove|delete|discard|clear)_/;
/** A destructive call outside the dialog needs an entry here, with a reason. */
const ALLOW = {
  // service name: reason
};

const destructiveServices = [...services.matchAll(/^([a-z_]+):/gm)]
  .map((m) => m[1])
  .filter((n) => DESTRUCTIVE.test(n));

describe('destructive actions go through the confirm dialog', () => {
  it('finds the destructive services', () => {
    expect(destructiveServices).toEqual(expect.arrayContaining(['remove_light', 'remove_signal']));
  });

  it.each(destructiveServices)('%s is called only inside _confirmDestructive', (name) => {
    if (ALLOW[name]) return;
    const re = new RegExp(`['"\`]${name}['"\`]`, 'g');
    const hits = [...card.matchAll(re)];
    expect(hits.length).toBeGreaterThan(0);
    for (const hit of hits) {
      const before = card.slice(0, hit.index);
      // The enclosing method starts at the last line like "  _name(args) {".
      const starts = [...before.matchAll(/^ {2}(?:async )?[_a-zA-Z]+\([^)]*\) \{$/gm)];
      const start = starts.length ? starts[starts.length - 1].index : 0;
      const inMethod = before.slice(start);
      const line = before.slice(before.lastIndexOf('\n', hit.index) + 1);
      expect(
        inMethod.includes('_confirmDestructive('),
        `${name} is called outside _confirmDestructive near: ${line.trim()}`,
      ).toBe(true);
    }
  });

  it('has no two-tap pattern', () => {
    expect(card).not.toMatch(/_confirmDelete|Click again to confirm/);
  });
});
