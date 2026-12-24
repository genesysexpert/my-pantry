// The app frame. It knows nothing about any one feature: it builds the
// summary cards, tabs and buttons from what the features declare, keeps the
// shared filters, and redraws the active tab when the list changes.

import { CATEGORIES } from '../core/config.js';
import { h, setChildren, loadStyle } from '../core/dom.js';
import { emptyState } from '../core/components.js';
import * as store from '../core/store.js';
import * as events from '../core/events.js';

export function startShell(features) {
  loadStyle(new URL('./shell.css', import.meta.url));
  for (const f of features) if (f.style) loadStyle(f.style);

  const tabs = features.filter(f => f.tab).map(f => f.tab).sort((a, b) => a.order - b.order);
  const actions = place => features.flatMap(f => f.actions ?? []).filter(a => a.place === place)
    .map(a => h('button', { type: 'button', class: place === 'header' ? 'addbtn' : `btn ${a.primary ? 'p' : 's'}`,
      onclick: () => events.emit(a.event, a.event === 'item:new' && ui.cat !== 'All' ? { cat: ui.cat } : undefined) }, a.label));

  const ui = { tab: tabs[0]?.id, cat: 'All', query: '' };
  const status = h('div', { class: 'status', role: 'status' }, 'Loading your kitchen…');
  const cards = tabs.filter(t => t.summary).map(t => ({
    tab: t,
    num: h('b', {}, '0'),
  }));
  const tabButtons = tabs.map(t => h('button', { class: 'tab', role: 'tab', type: 'button', onclick: () => select(t.id) }, t.label));
  const search = h('input', { class: 'search', type: 'search', placeholder: 'Search in English or ಕನ್ನಡ', 'aria-label': 'Search items',
    autocomplete: 'off', maxlength: 60, oninput: e => { ui.query = e.target.value; render(); } });
  const chips = h('div', { class: 'chips' });
  const view = h('div');

  setChildren(document.body,
    h('header', {}, h('div', { class: 'wrap' },
      h('div', { class: 'top' }, h('h1', {}, 'Kitchen'), actions('header')),
      status,
      h('div', { class: 'stats' }, cards.map(c => h('button', { type: 'button', class: `stat ${c.tab.summary.tone ?? ''}`, onclick: () => select(c.tab.id) },
        c.num, h('span', {}, c.tab.summary.label)))))),
    h('nav', {}, h('div', { class: 'wrap' }, h('div', { class: 'tabs', role: 'tablist' }, tabButtons), h('div', { class: 'tools' }, search, chips))),
    h('main', {}, h('div', { class: 'wrap' }, view, h('div', { class: 'row footer' }, actions('footer')))),
    h('div', { class: 'toast', id: 'toast', role: 'status' }));

  function select(id) { ui.tab = id; render(); scrollTo({ top: 0 }); }

  function clearFilters() { ui.cat = 'All'; ui.query = ''; search.value = ''; render(); }

  function render() {
    const items = store.all();
    const tab = tabs.find(t => t.id === ui.tab) ?? tabs[0];
    cards.forEach((c, n) => {
      c.num.textContent = c.tab.count(items);
      c.num.parentElement.classList.toggle('on', c.tab === tab);
    });
    tabButtons.forEach((b, n) => b.setAttribute('aria-selected', String(tabs[n] === tab)));

    const scope = tab.scope(items);
    const cats = CATEGORIES.filter(c => c === ui.cat || scope.some(i => i.cat === c));
    setChildren(chips, ['All', ...cats].map(c => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(c === ui.cat),
      onclick: () => { ui.cat = c; render(); } }, c)));

    if (!items.length) {
      return setChildren(view, emptyState('Nothing tracked yet', 'Add what you have at home, then tap an item whenever it runs low.', actions('empty')));
    }
    const filter = { cat: ui.cat, query: ui.query };
    const filtered = ui.cat !== 'All' || ui.query.trim() !== '';
    tab.render(view, {
      items, filter, filtered,
      openItem: id => events.emit('item:open', { id }),
      nothingHere: what => emptyState('Nothing here',
        `No ${what}${ui.cat !== 'All' ? ` in ${ui.cat}` : ''}${ui.query.trim() ? ' that match your search' : ''}.`,
        h('button', { class: 'btn s', type: 'button', onclick: clearFilters }, 'Show all')),
    });
  }

  events.on('status', text => { status.textContent = text; });
  store.subscribe(render);
  render();
}
