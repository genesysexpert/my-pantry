// Codec for backup codes and setup links: the item list as compact JSON in base64url.
// A code is untrusted input, so decoding checks size, shape and every field.

import { LIMITS } from './config.js';
import { sanitizeList } from './model.js';

const FIELDS = ['id', 'name', 'alt', 'lvl', 'qty', 'unit', 'cat', 'exp', 'note'];
const CODE_PATTERN = /^[A-Za-z0-9_-]+$/;

export class BackupError extends Error {}

function toBase64Url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(code) {
  const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}

export function encode(items) {
  const rows = items.map(i => FIELDS.map(k => i[k] ?? ''));
  return toBase64Url(new TextEncoder().encode(JSON.stringify(rows)));
}

/** Accepts a bare code, or a whole setup link that contains "#d=<code>". */
export function extractCode(text) {
  const s = String(text ?? '').trim();
  const m = /#d=([A-Za-z0-9_-]+)/.exec(s);
  return m ? m[1] : s;
}

export function decode(text) {
  const code = extractCode(text);
  if (!code) throw new BackupError('Paste a backup code first.');
  if (code.length > LIMITS.maxCodeLength) throw new BackupError('That backup code is too large.');
  if (!CODE_PATTERN.test(code)) throw new BackupError('That is not a valid backup code.');
  let rows;
  try {
    rows = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fromBase64Url(code)));
  } catch {
    throw new BackupError('That backup code is damaged or incomplete.');
  }
  if (!Array.isArray(rows)) throw new BackupError('That is not a valid backup code.');
  if (rows.length > LIMITS.maxItems) throw new BackupError(`A backup can hold at most ${LIMITS.maxItems} items.`);
  const objects = rows.filter(Array.isArray).map(r => Object.fromEntries(FIELDS.map((k, n) => [k, r[n]])));
  const items = sanitizeList(objects);
  if (rows.length && !items.length) throw new BackupError('That backup code has no items in it.');
  return items;
}
