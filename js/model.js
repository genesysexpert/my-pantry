// The item model: the only place that decides what a valid item looks like.
// Everything that enters the app (typing, storage, setup links, backups)
// passes through sanitizeItem, so the rest of the code can trust its input.

import { CATEGORIES, UNITS, LEVELS, PLENTY, LIMITS, SOON_DAYS } from './config.js';
import { parseDate, daysLeft } from './dates.js';

// Control characters and bidirectional overrides can disguise text; drop them.
const UNSAFE_CHARS = /[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
const ID_PATTERN = /^[A-Za-z0-9_-]+$/;

export function cleanText(value, max) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(UNSAFE_CHARS, '').trim().slice(0, max);
}

export function cleanNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = typeof value === 'number' ? value : parseFloat(value);
  if (!Number.isFinite(n) || n < 0 || n > 1e6) return null;
  return Math.round(n * 100) / 100;
}

export function isValidId(id) {
  return typeof id === 'string' && id.length > 0 && id.length <= LIMITS.id && ID_PATTERN.test(id);
}

export function newId() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return 'i' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Returns a clean item, or null if the input can't be an item (no name).
 * Older saved items have no level: they get one from quantity and warning level.
 */
export function sanitizeItem(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const name = cleanText(raw.name, LIMITS.name);
  if (!name) return null;
  const qty = cleanNumber(raw.qty);
  const low = cleanNumber(raw.low) ?? 0;
  const lvlNum = typeof raw.lvl === 'string' && raw.lvl !== '' ? Number(raw.lvl) : raw.lvl;
  const lvl = Number.isInteger(lvlNum) && lvlNum >= 0 && lvlNum < LEVELS.length
    ? lvlNum
    : (qty !== null && qty <= low ? 0 : PLENTY);
  return {
    id: isValidId(raw.id) ? raw.id : newId(),
    name,
    alt: cleanText(raw.alt, LIMITS.alt),
    lvl,
    qty,
    unit: UNITS.includes(raw.unit) ? raw.unit : 'pcs',
    cat: CATEGORIES.includes(raw.cat) ? raw.cat : 'Other',
    low,
    exp: parseDate(raw.exp) ? raw.exp : '',
    note: cleanText(raw.note, LIMITS.note),
    updated: Number.isFinite(+raw.updated) && +raw.updated > 0 ? +raw.updated : 0,
  };
}

/** Cleans a whole list: drops invalid entries, caps the size, removes duplicate ids. */
export function sanitizeList(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const raw of list.slice(0, LIMITS.maxItems)) {
    const item = sanitizeItem(raw);
    if (!item) continue;
    if (seen.has(item.id)) item.id = newId();
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export const isLow = item => item.lvl <= 1;

export function isExpiring(item, now) {
  const n = daysLeft(item.exp, now);
  return n !== null && n <= SOON_DAYS;
}

export const needsBuying = (item, now) => isLow(item) || isExpiring(item, now);

export const amountText = item => (item.qty !== null ? `${item.qty} ${item.unit}` : '');

export function matches(item, { cat = 'All', query = '' } = {}) {
  if (cat !== 'All' && item.cat !== cat) return false;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [item.name, item.alt, item.note].some(t => t.toLowerCase().includes(q));
}

export const byName = (a, b) => a.name.localeCompare(b.name);
