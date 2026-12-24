import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeItem, sanitizeList, cleanText, isLow, isExpiring, matches } from '../js/model.js';
import { parseDate } from '../js/dates.js';

test('keeps a normal item as it is', () => {
  const it = sanitizeItem({ id: 'rice', name: 'Rice', alt: 'ಅಕ್ಕಿ', lvl: 2, qty: 5, unit: 'kg', cat: 'Pantry', exp: '', note: 'Bag' });
  assert.deepEqual({ ...it, updated: 0 }, { id: 'rice', name: 'Rice', alt: 'ಅಕ್ಕಿ', lvl: 2, qty: 5, unit: 'kg', cat: 'Pantry', low: 0, exp: '', note: 'Bag', updated: 0 });
});

test('loads items saved by the first version (no level yet)', () => {
  assert.equal(sanitizeItem({ id: 'a', name: 'Milk', qty: 1, low: 0 }).lvl, 3);
  assert.equal(sanitizeItem({ id: 'b', name: 'Eggs', qty: 0, low: 1 }).lvl, 0);
});

test('rejects things that are not items', () => {
  for (const bad of [null, 42, 'Rice', [], {}, { name: '   ' }, { name: '\u0000\u202e' }]) {
    assert.equal(sanitizeItem(bad), null);
  }
});

test('falls back to safe values for unknown fields', () => {
  const it = sanitizeItem({ id: '../../etc', name: 'X', lvl: 9, unit: 'barrel', cat: 'Garage', qty: -4, exp: '2026-02-31' });
  assert.match(it.id, /^i[0-9a-f]{16}$/);
  assert.equal(it.lvl, 3);
  assert.equal(it.unit, 'pcs');
  assert.equal(it.cat, 'Other');
  assert.equal(it.qty, null);
  assert.equal(it.exp, '');
});

test('strips control and direction-override characters and caps length', () => {
  assert.equal(cleanText('Ri\u202Ece\u0007', 60), 'Rice');
  assert.equal(cleanText('x'.repeat(500), 60).length, 60);
  assert.equal(cleanText({ toString: () => 'evil' }, 60), '');
});

test('markup in names stays plain text data', () => {
  const it = sanitizeItem({ name: '<img src=x onerror=alert(1)>' });
  assert.equal(it.name, '<img src=x onerror=alert(1)>'); // stored as text; the UI only ever renders text nodes
});

test('lists drop junk, cap size and fix duplicate ids', () => {
  const list = sanitizeList([{ id: 'a', name: 'A' }, { id: 'a', name: 'B' }, null, { name: '' }]);
  assert.equal(list.length, 2);
  assert.notEqual(list[0].id, list[1].id);
  assert.equal(sanitizeList(Array.from({ length: 5000 }, (_, n) => ({ name: 'n' + n }))).length, 1000);
  assert.deepEqual(sanitizeList('nope'), []);
});

test('low, expiring and search rules', () => {
  const now = new Date(2026, 11, 24);
  assert.equal(isLow({ lvl: 1 }), true);
  assert.equal(isLow({ lvl: 2 }), false);
  assert.equal(isExpiring({ exp: '2026-12-26' }, now), true);
  assert.equal(isExpiring({ exp: '2027-01-30' }, now), false);
  const dal = { name: 'Toor dal', alt: 'ತೊಗರಿ ಬೇಳೆ', note: '', cat: 'Pantry' };
  assert.equal(matches(dal, { query: 'ತೊಗರಿ' }), true);
  assert.equal(matches(dal, { cat: 'Spices' }), false);
  assert.ok(parseDate('2026-12-24'));
  assert.equal(parseDate('24/12/2026'), null);
});
