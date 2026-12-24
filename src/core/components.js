// Small view pieces that several features show the same way.

import { LEVELS } from './config.js';
import { daysLeft, formatDate, expiryLabel } from './dates.js';
import { isExpiring } from './model.js';
import { h } from './dom.js';

export const levelBars = () => h('span', { class: 'bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));

export const levelBadge = item => h('span', { class: `lvl l${item.lvl}` }, levelBars(), LEVELS[item.lvl]);

export function itemNames(item) {
  return [
    h('div', { class: 'name' }, item.name),
    item.alt ? h('div', { class: 'alt', lang: 'kn' }, item.alt) : null,
  ];
}

export function expiryTag(item) {
  const n = daysLeft(item.exp);
  if (n === null) return null;
  return isExpiring(item)
    ? h('span', { class: 'tag r' }, expiryLabel(n))
    : h('span', {}, `Use by ${formatDate(item.exp)}`);
}

/** A tappable item row; tapping asks the item editor to open it. */
export function itemRow(item, { meta = [], onOpen }) {
  return h('button', { class: 'item', type: 'button', 'aria-label': `${item.name}, ${LEVELS[item.lvl]}`, onclick: () => onOpen(item.id) },
    h('div', {}, itemNames(item), h('div', { class: 'meta' }, meta)),
    levelBadge(item));
}

export function group(title, rows, count) {
  return [
    h('div', { class: 'group' }, h('span', {}, title), count !== undefined ? h('span', {}, count) : null),
    h('div', { class: 'list' }, rows),
  ];
}

export function emptyState(title, text, ...buttons) {
  return h('div', { class: 'empty' }, h('h2', {}, title), h('p', {}, text),
    buttons.length ? h('div', { class: 'row center' }, buttons) : null);
}
