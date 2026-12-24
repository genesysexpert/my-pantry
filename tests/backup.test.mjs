import test from 'node:test';
import assert from 'node:assert/strict';
import { encode, decode, extractCode, BackupError } from '../js/backup.js';

const items = [
  { id: 'rice', name: 'Rice', alt: 'ಅಕ್ಕಿ', lvl: 3, qty: 5, unit: 'kg', cat: 'Pantry', exp: '', note: 'Bag' },
  { id: 'palak', name: 'Spinach', alt: 'ಪಾಲಕ್ ಸೊಪ್ಪು', lvl: 0, qty: null, unit: 'pack', cat: 'Produce', exp: '2026-12-26', note: '' },
];

test('a backup round-trips, Kannada included', () => {
  const back = decode(encode(items));
  assert.deepEqual(back.map(({ updated, low, ...r }) => r), items);
});

test('a whole setup link works as a backup code', () => {
  const link = `https://example.github.io/my-pantry/#d=${encode(items)}`;
  assert.equal(extractCode(link), encode(items));
  assert.equal(decode(link).length, 2);
});

test('rejects broken, oversized or foreign codes with a clear message', () => {
  const bad = ['', 'not a code!', 'abc', btoa('{"a":1}'), 'A'.repeat(500_000)];
  for (const code of bad) assert.throws(() => decode(code), BackupError);
});

test('rejects too many items', () => {
  const many = Array.from({ length: 1001 }, (_, n) => ({ id: 'x' + n, name: 'n' + n }));
  assert.throws(() => decode(encode(many)), /at most 1000/);
});

test('cleans hostile values inside an otherwise valid code', () => {
  const evil = encode([{ id: '<script>', name: 'Salt\u202E', lvl: 'drop table', unit: '"><svg>', cat: '__proto__', exp: 'never', note: 'x'.repeat(999) }]);
  const [it] = decode(evil);
  assert.match(it.id, /^i[0-9a-f]{16}$/);
  assert.equal(it.name, 'Salt');
  assert.equal(it.lvl, 3);
  assert.equal(it.unit, 'pcs');
  assert.equal(it.cat, 'Other');
  assert.equal(it.exp, '');
  assert.equal(it.note.length, 120);
});
