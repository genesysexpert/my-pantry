// Feature: At home. Everything in the house, grouped by where it's kept.

import { CATEGORIES } from '../../core/config.js';
import { amountText, matches, byName } from '../../core/model.js';
import { itemRow, group, expiryTag } from '../../core/components.js';
import { h, setChildren } from '../../core/dom.js';

export default {
  name: 'inventory',
  tab: {
    id: 'all',
    label: 'At home',
    order: 1,
    summary: { label: 'At home' },
    count: items => items.length,
    scope: items => items,
    render(container, { items, filter, openItem, nothingHere }) {
      const list = items.filter(i => matches(i, filter)).sort(byName);
      if (!list.length) return setChildren(container, nothingHere('items'));
      const groups = filter.cat === 'All'
        ? CATEGORIES.map(c => [c, list.filter(i => i.cat === c)]).filter(([, l]) => l.length)
        : [[filter.cat, list]];
      setChildren(container, groups.map(([c, l]) => group(c, l.map(i => itemRow(i, {
        onOpen: openItem,
        meta: [amountText(i) ? h('span', {}, amountText(i)) : null, expiryTag(i)],
      })), l.length)));
    },
  },
};
