// Feature: Alerts. What to use first and what is running out.

import { isLow, isExpiring, needsBuying, matches, byName } from '../../core/model.js';
import { daysLeft } from '../../core/dates.js';
import { itemRow, group, expiryTag, emptyState } from '../../core/components.js';
import { h, setChildren } from '../../core/dom.js';

const row = openItem => i => itemRow(i, { onOpen: openItem, meta: [h('span', {}, i.cat), expiryTag(i)] });

export default {
  name: 'alerts',
  tab: {
    id: 'alerts',
    label: 'Alerts',
    order: 2,
    summary: { label: 'Expiring soon', tone: 'red' },
    count: items => items.filter(i => isExpiring(i)).length,
    scope: items => items.filter(i => needsBuying(i)),
    render(container, { items, filter, filtered, openItem, nothingHere }) {
      const exp = items.filter(i => isExpiring(i) && matches(i, filter)).sort((a, b) => daysLeft(a.exp) - daysLeft(b.exp));
      const low = items.filter(i => isLow(i) && !isExpiring(i) && matches(i, filter)).sort((a, b) => a.lvl - b.lvl || byName(a, b));
      if (!exp.length && !low.length) {
        return setChildren(container, filtered ? nothingHere('alerts') : emptyState('All good', 'Nothing is expiring or running low.'));
      }
      setChildren(container,
        exp.length ? group('Use first', exp.map(row(openItem))) : null,
        low.length ? group('Low or out', low.map(row(openItem))) : null);
    },
  },
};
