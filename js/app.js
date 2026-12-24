// Entry point: wires the store, views and sheets together and starts the app.

import { SETUP_FLAG } from './config.js';
import { needsBuying, isExpiring, isLow, matches } from './model.js';
import * as store from './store.js';
import { decode } from './backup.js';
import { $, h, setChildren, toast } from './dom.js';
import { renderView, categoriesFor } from './views/list.js';
import { initSheets, openQuick, openForm, refreshQuick } from './views/sheets.js';

// Refuse to run inside someone else's frame (clickjacking).
if (window.top !== window.self) {
  document.body.replaceChildren(document.createTextNode('My Pantry can only be opened directly.'));
  throw new Error('framed');
}

const ui = { tab: 'all', cat: 'All', query: '' };

function render() {
  const items = store.all();
  $('nExp').textContent = items.filter(i => isExpiring(i)).length;
  $('nLow').textContent = items.filter(isLow).length;
  $('nAll').textContent = items.length;
  for (const [id, t] of [['sExp', 'alerts'], ['sLow', 'shop'], ['sAll', 'all']]) $(id).classList.toggle('on', ui.tab === t);
  for (const b of document.querySelectorAll('.tab')) b.setAttribute('aria-selected', String(b.dataset.tab === ui.tab));
  setChildren($('cats'), ['All', ...categoriesFor(items, ui.tab, ui.cat)]
    .map(c => h('button', { type: 'button', class: 'chip', dataset: { cat: c }, 'aria-pressed': String(c === ui.cat) }, c)));
  renderView($('view'), { items, ...ui });
  refreshQuick();
}

/** First launch: load the starter list from a private setup link, once. */
function importFromSetupLink() {
  let s;
  try { s = window.localStorage; } catch { return; }
  if (!s) return;
  const m = /#d=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (m && !store.all().length && !s.getItem(SETUP_FLAG)) {
    try { store.replaceAll(decode(m[1])); } catch { toast('The setup link was damaged, so no items were loaded.'); }
  }
  try { s.setItem(SETUP_FLAG, '1'); } catch { /* storage blocked */ }
  // Once installed, drop the list from the address so it isn't kept around.
  if (m && navigator.standalone) history.replaceState(null, '', location.pathname);
}

function start() {
  const { openStarter } = initSheets();
  store.setErrorHandler(msg => { $('status').textContent = msg; });
  store.subscribe(render);
  store.load();
  importFromSetupLink();

  $('status').textContent = navigator.standalone
    ? 'Saved on this phone. Tap any item to update how much is left.'
    : 'Tip: tap Share, then Add to Home Screen, to use this as an app.';

  $('add').addEventListener('click', () => openForm(null, ui.cat !== 'All' ? ui.cat : undefined));
  $('q').addEventListener('input', e => { ui.query = e.target.value; render(); });

  document.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t || t.closest('.sheet')) return;
    const d = t.dataset;
    if (d.tab || d.go) { ui.tab = d.tab || d.go; render(); scrollTo({ top: 0 }); }
    else if (d.cat) { ui.cat = d.cat; render(); }
    else if (d.open) openQuick(d.open);
    else if (d.got) {
      const it = store.get(d.got);
      if (it) { store.upsert({ ...it, lvl: 3 }); toast(`${it.name} is back to Plenty`, () => store.upsert(it)); }
    }
    else if (t.id === 'clearFilter') { ui.cat = 'All'; ui.query = ''; $('q').value = ''; render(); }
    else if (t.id === 'addFirst') openForm(null);
    else if (t.id === 'openStarter') openStarter();
    else if (t.id === 'copyList') {
      const text = store.all().filter(i => needsBuying(i) && matches(i, { cat: ui.cat }))
        .map(i => `- ${i.name}${i.alt ? ` (${i.alt})` : ''}`).join('\n');
      navigator.clipboard?.writeText(text).then(() => toast('Shopping list copied'), () => toast('Copy was blocked here'));
    }
  });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

start();
