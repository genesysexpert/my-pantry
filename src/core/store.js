// Holds the item list and saves it on this device. Views subscribe to changes.

import { STORAGE_KEY } from './config.js';
import { sanitizeItem, sanitizeList } from './model.js';

let items = [];
const listeners = new Set();
let onError = () => {};

function storage() {
  try { return window.localStorage; } catch { return null; }
}

function emit() {
  for (const fn of listeners) fn(items);
}

function persist() {
  const s = storage();
  if (!s) { onError('This browser is blocking storage, so changes will not be kept.'); return; }
  try {
    s.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    onError('Could not save. Your phone may be out of storage space.');
  }
}

export function setErrorHandler(fn) { onError = fn; }

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Loads the saved list. A damaged entry is skipped instead of breaking the app. */
export function load() {
  const s = storage();
  let raw = [];
  try { raw = JSON.parse(s?.getItem(STORAGE_KEY) || '[]'); } catch { raw = []; }
  items = sanitizeList(raw);
  emit();
  return items;
}

export const all = () => items;
export const get = id => items.find(i => i.id === id);

export function upsert(raw) {
  const item = sanitizeItem({ ...raw, updated: Date.now() });
  if (!item) return null;
  const k = items.findIndex(i => i.id === item.id);
  items = k >= 0 ? items.map((i, n) => (n === k ? item : i)) : [...items, item];
  persist();
  emit();
  return item;
}

export function remove(id) {
  items = items.filter(i => i.id !== id);
  persist();
  emit();
}

export function replaceAll(list) {
  items = sanitizeList(list);
  persist();
  emit();
  return items;
}
