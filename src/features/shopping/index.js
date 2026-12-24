// Feature: To buy. Low, out and soon-expiring items, with Bought and Copy list.

import { LEVELS, PLENTY } from '../../core/config.js';
import { isLow, isExpiring, needsBuying, matches, byName } from '../../core/model.js';
import { daysLeft, expiryLabel } from '../../core/dates.js';
import { itemNames, group, emptyState } from '../../core/components.js';
import { h, setChildren, toast } from '../../core/dom.js';
import * as store from '../../core/store.js';

function bought(item) {
  store.upsert({ ...item, lvl: PLENTY });
  toast(`${item.name} is back to Plenty`, () => store.upsert(item));
}

function copyList(list) {
  const text = list.map(i => `- ${i.name}${i.alt ? ` (${i.alt})` : ''}`).join('\n');
  navigator.clipboard?.writeText(text).then(() => toast('Shopping list copied'), () => toast('Copy was blocked here'));
}

const shopRow = item => h('div', { class: 'shoprow' },
  h('div', {}, itemNames(item), h('div', { class: 'meta' },
    h('span', {}, item.cat),
    h('span', { class: `lvl inline l${item.lvl}` }, LEVELS[item.lvl]),
    isExpiring(item) ? h('span', { class: 'tag r' }, expiryLabel(daysLeft(item.exp))) : null)),
  h('button', { class: 'got', type: 'button', onclick: () => bought(item) }, 'Bought'));

export default {
  name: 'shopping',
  style: new URL('./style.css', import.meta.url),
  tab: {
    id: 'shop',
    label: 'To buy',
    order: 3,
    summary: { label: 'Low or out', tone: 'amb' },
    count: items => items.filter(isLow).length,
    scope: items => items.filter(i => needsBuying(i)),
    render(container, { items, filter, filtered, nothingHere }) {
      const low = items.filter(i => isLow(i) && matches(i, filter)).sort((a, b) => a.lvl - b.lvl || a.cat.localeCompare(b.cat) || byName(a, b));
      const exp = items.filter(i => isExpiring(i) && !isLow(i) && matches(i, filter)).sort((a, b) => daysLeft(a.exp) - daysLeft(b.exp));
      if (!low.length && !exp.length) {
        return setChildren(container, filtered ? nothingHere('items to buy') : emptyState('Nothing to buy', 'Items appear here when you mark them Low or Out.'));
      }
      setChildren(container,
        h('p', { class: 'note' }, 'Tap Bought after shopping and the item goes back to Plenty.'),
        low.length ? group('Low or out', low.map(shopRow), low.length) : null,
        exp.length ? group('Expiring soon, replace if needed', exp.map(shopRow)) : null,
        h('div', { class: 'row' }, h('span', { class: 'grow' }),
          h('button', { class: 'btn s', type: 'button', onclick: () => copyList([...low, ...exp]) }, 'Copy list')));
    },
  },
};
