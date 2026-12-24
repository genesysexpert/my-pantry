// Feature: item editor. The quick "how much is left" sheet and the full
// add/edit form. Other features open it through events, never directly.

import { CATEGORIES, UNITS, LEVELS, PLENTY } from '../../core/config.js';
import { daysLeft, formatDate, expiryLabel } from '../../core/dates.js';
import { amountText } from '../../core/model.js';
import { levelBars } from '../../core/components.js';
import { h, setChildren, createSheet, toast } from '../../core/dom.js';
import * as store from '../../core/store.js';
import * as events from '../../core/events.js';

const levelButtons = (selected, onPick) =>
  [3, 2, 1, 0].map(l => h('button', { type: 'button', class: `lv l${l}`, 'aria-pressed': String(l === selected), onclick: () => onPick(l) },
    levelBars(), h('span', {}, LEVELS[l])));

const field = (label, input, full) => h('label', { class: full ? 'full' : null }, label, input);

/* ---------- quick sheet ---------- */
function buildQuick() {
  let id = null;
  const sheet = createSheet({ label: 'How much is left', onClose: () => { id = null; } });
  const title = h('h2'), alt = h('p', { class: 'sub', lang: 'kn' }), levels = h('div', { class: 'levels' }), facts = h('div', { class: 'facts' });
  setChildren(sheet.panel, title, alt, h('div', { class: 'q' }, 'How much is left?'), levels, facts,
    h('div', { class: 'row' },
      h('button', { class: 'btn s', type: 'button', onclick: () => { const x = id; sheet.close(); events.emit('item:edit', { id: x }); } }, 'Edit details'),
      h('span', { class: 'grow' }),
      h('button', { class: 'btn p', type: 'button', onclick: () => sheet.close() }, 'Done')));

  function fill() {
    const it = id && store.get(id);
    if (!it) return sheet.close();
    title.textContent = it.name;
    alt.textContent = it.alt;
    alt.hidden = !it.alt;
    setChildren(levels, levelButtons(it.lvl, l => { if (l !== it.lvl) store.upsert({ ...it, lvl: l }); }));
    const rows = [['Where', it.cat]];
    if (amountText(it)) rows.push(['Amount', amountText(it)]);
    if (it.exp) rows.push(['Expiry', `${formatDate(it.exp)} (${expiryLabel(daysLeft(it.exp)).toLowerCase()})`]);
    if (it.note) rows.push(['Note', it.note]);
    setChildren(facts, rows.map(([a, b]) => h('div', {}, h('span', {}, a), h('b', {}, b))));
  }

  events.on('item:open', ({ id: next }) => { id = next; fill(); sheet.open(); });
  store.subscribe(() => { if (sheet.isOpen()) fill(); });
}

/* ---------- full form ---------- */
function buildForm() {
  let editing = null, level = PLENTY;
  const sheet = createSheet({ label: 'Edit item', form: true, onClose: () => { editing = null; } });
  const f = {
    name: h('input', { required: true, maxlength: 60, placeholder: 'e.g. Basmati rice' }),
    alt: h('input', { maxlength: 60, lang: 'kn', placeholder: 'ಉದಾ. ಅಕ್ಕಿ' }),
    cat: h('select', {}, CATEGORIES.map(c => h('option', {}, c))),
    qty: h('input', { type: 'number', inputmode: 'decimal', min: 0, max: 1000000, step: 'any', placeholder: 'e.g. 5' }),
    unit: h('select', {}, UNITS.map(u => h('option', {}, u))),
    exp: h('input', { type: 'date' }),
    note: h('input', { maxlength: 120, placeholder: 'Brand, shelf, anything' }),
  };
  const title = h('h2'), levels = h('div', { class: 'levels' });
  const del = h('button', { type: 'button', class: 'btn d', onclick: remove }, 'Delete');
  const setLevel = l => { level = l; setChildren(levels, levelButtons(l, setLevel)); };

  setChildren(sheet.panel, title,
    h('div', { class: 'grid' }, field('Name', f.name, true), field('Kannada name (optional)', f.alt, true), field('Where', f.cat, true)),
    h('div', { class: 'q' }, 'How much is left?'), levels,
    h('div', { class: 'grid' }, field('Amount (optional)', f.qty), field('Unit', f.unit),
      field('Expiry date (optional)', f.exp, true), field('Note (optional)', f.note, true)),
    h('div', { class: 'row' }, del, h('span', { class: 'grow' }),
      h('button', { type: 'button', class: 'btn s', onclick: () => sheet.close() }, 'Cancel'),
      h('button', { type: 'submit', class: 'btn p' }, 'Save')));

  sheet.panel.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.name.value.trim()) return f.name.focus();
    const old = editing ? store.get(editing) : {};
    store.upsert({ ...old, id: editing ?? undefined, name: f.name.value, alt: f.alt.value, lvl: level, qty: f.qty.value,
      unit: f.unit.value, cat: f.cat.value, exp: f.exp.value, note: f.note.value });
    sheet.close();
  });

  function remove() {
    const it = store.get(editing);
    if (!it) return;
    store.remove(it.id);
    sheet.close();
    toast(`Deleted ${it.name}`, () => store.upsert(it));
  }

  function open(item, cat) {
    editing = item?.id ?? null;
    const d = item ?? { name: '', alt: '', lvl: PLENTY, qty: null, unit: 'pcs', cat: cat || 'Pantry', exp: '', note: '' };
    title.textContent = item ? 'Edit item' : 'Add item';
    f.name.value = d.name; f.alt.value = d.alt; f.qty.value = d.qty ?? ''; f.unit.value = d.unit;
    f.cat.value = d.cat; f.exp.value = d.exp; f.note.value = d.note;
    setLevel(d.lvl);
    del.hidden = !item;
    sheet.open();
    if (!item) setTimeout(() => f.name.focus(), 60);
  }

  events.on('item:edit', ({ id }) => { const it = store.get(id); if (it) open(it); });
  events.on('item:new', ({ cat } = {}) => open(null, cat));
}

export default {
  name: 'item-editor',
  style: new URL('./style.css', import.meta.url),
  actions: [
    { place: 'header', label: '+ Add item', primary: true, event: 'item:new' },
    { place: 'empty', label: 'Add an item', primary: true, event: 'item:new' },
  ],
  init() { buildQuick(); buildForm(); },
};
