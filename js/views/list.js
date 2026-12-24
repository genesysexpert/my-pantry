// Draws the three tabs: At home, Alerts and To buy.

import { CATEGORIES, LEVELS } from '../config.js';
import { daysLeft, formatDate, expiryLabel } from '../dates.js';
import { isLow, isExpiring, needsBuying, amountText, matches, byName } from '../model.js';
import { h, setChildren } from '../dom.js';

export const levelBars = () => h('span', { class: 'bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));

function names(item) {
  return [
    h('div', { class: 'name' }, item.name),
    item.alt ? h('div', { class: 'alt', lang: 'kn' }, item.alt) : null,
  ];
}

function expiryBit(item) {
  const n = daysLeft(item.exp);
  if (n === null) return null;
  return isExpiring(item)
    ? h('span', { class: 'tag r' }, expiryLabel(n))
    : h('span', {}, `Use by ${formatDate(item.exp)}`);
}

function itemRow(item, showCat) {
  const meta = [showCat ? h('span', {}, item.cat) : null, amountText(item) ? h('span', {}, amountText(item)) : null, expiryBit(item)];
  return h('button', { class: 'item', type: 'button', dataset: { open: item.id }, 'aria-label': `${item.name}, ${LEVELS[item.lvl]}` },
    h('div', {}, names(item), h('div', { class: 'meta' }, meta)),
    h('span', { class: `lvl l${item.lvl}` }, levelBars(), LEVELS[item.lvl]),
  );
}

function shopRow(item) {
  return h('div', { class: 'shoprow' },
    h('div', {}, names(item), h('div', { class: 'meta' },
      h('span', {}, item.cat),
      h('span', { class: `lvl inline l${item.lvl}` }, LEVELS[item.lvl]),
      isExpiring(item) ? h('span', { class: 'tag r' }, expiryLabel(daysLeft(item.exp))) : null,
    )),
    h('button', { class: 'got', type: 'button', dataset: { got: item.id } }, 'Bought'),
  );
}

function group(title, rows, count) {
  return [
    h('div', { class: 'group' }, h('span', {}, title), count !== undefined ? h('span', {}, count) : null),
    h('div', { class: 'list' }, rows),
  ];
}

function emptyState(title, text, ...buttons) {
  return h('div', { class: 'empty' }, h('h2', {}, title), h('p', {}, text),
    buttons.length ? h('div', { class: 'row center' }, buttons) : null);
}

/** Categories worth offering as filters on the current tab. */
export function categoriesFor(items, tab, current) {
  const base = tab === 'all' ? items : items.filter(i => needsBuying(i));
  return CATEGORIES.filter(c => c === current || base.some(i => i.cat === c));
}

export function renderView(container, { items, tab, cat, query }) {
  const filter = { cat, query };
  const filtered = cat !== 'All' || query.trim() !== '';
  const nothing = () => emptyState('Nothing here',
    `No ${tab === 'shop' ? 'items to buy' : tab === 'alerts' ? 'alerts' : 'items'}${cat !== 'All' ? ` in ${cat}` : ''}${query.trim() ? ' that match your search' : ''}.`,
    h('button', { class: 'btn s', type: 'button', id: 'clearFilter' }, 'Show all'));

  if (!items.length) {
    return setChildren(container, emptyState('Nothing tracked yet', 'Add what you have at home, then tap an item whenever it runs low.',
      h('button', { class: 'btn s', type: 'button', id: 'openStarter' }, 'Quick add staples'),
      h('button', { class: 'btn p', type: 'button', id: 'addFirst' }, 'Add an item')));
  }

  if (tab === 'all') {
    const list = items.filter(i => matches(i, filter)).sort(byName);
    if (!list.length) return setChildren(container, nothing());
    const groups = cat === 'All'
      ? CATEGORIES.map(c => [c, list.filter(i => i.cat === c)]).filter(([, l]) => l.length)
      : [[cat, list]];
    return setChildren(container, groups.map(([c, l]) => group(c, l.map(i => itemRow(i)), l.length)));
  }

  if (tab === 'alerts') {
    const exp = items.filter(i => isExpiring(i) && matches(i, filter)).sort((a, b) => daysLeft(a.exp) - daysLeft(b.exp));
    const low = items.filter(i => isLow(i) && !isExpiring(i) && matches(i, filter)).sort((a, b) => a.lvl - b.lvl || byName(a, b));
    if (!exp.length && !low.length) {
      return setChildren(container, filtered ? nothing() : emptyState('All good', 'Nothing is expiring or running low.'));
    }
    return setChildren(container,
      exp.length ? group('Use first', exp.map(i => itemRow(i, true))) : null,
      low.length ? group('Low or out', low.map(i => itemRow(i, true))) : null);
  }

  const low = items.filter(i => isLow(i) && matches(i, filter)).sort((a, b) => a.lvl - b.lvl || a.cat.localeCompare(b.cat) || byName(a, b));
  const exp = items.filter(i => isExpiring(i) && !isLow(i) && matches(i, filter)).sort((a, b) => daysLeft(a.exp) - daysLeft(b.exp));
  if (!low.length && !exp.length) {
    return setChildren(container, filtered ? nothing() : emptyState('Nothing to buy', 'Items appear here when you mark them Low or Out.'));
  }
  setChildren(container,
    h('p', { class: 'note' }, 'Tap Bought after shopping and the item goes back to Plenty.'),
    low.length ? group('Low or out', low.map(shopRow), low.length) : null,
    exp.length ? group('Expiring soon, replace if needed', exp.map(shopRow)) : null,
    h('div', { class: 'row' }, h('span', { class: 'grow' }), h('button', { class: 'btn s', type: 'button', id: 'copyList' }, 'Copy list')));
}
