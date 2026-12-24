// The bottom sheets: quick level update, full edit form, staples, backup.

import { CATEGORIES, UNITS, LEVELS, PLENTY, STAPLES } from '../config.js';
import { daysLeft, formatDate, expiryLabel } from '../dates.js';
import { amountText } from '../model.js';
import * as store from '../store.js';
import { encode, decode, BackupError } from '../backup.js';
import { $, h, setChildren, openSheet, closeSheet, toast } from '../dom.js';
import { levelBars } from './list.js';

const levelButtons = (selected, attr) =>
  [3, 2, 1, 0].map(l => h('button', { type: 'button', class: `lv l${l}`, [attr]: l, 'aria-pressed': String(l === selected) },
    levelBars(), h('span', {}, LEVELS[l])));

/* ---------- quick sheet: how much is left ---------- */
let quickId = null;

export function refreshQuick() {
  if (!quickId) return;
  const it = store.get(quickId);
  if (!it) return closeQuick();
  $('qName').textContent = it.name;
  $('qAlt').textContent = it.alt;
  $('qAlt').hidden = !it.alt;
  setChildren($('qLevels'), levelButtons(it.lvl, 'data-ql'));
  const facts = [['Where', it.cat]];
  if (amountText(it)) facts.push(['Amount', amountText(it)]);
  if (it.exp) facts.push(['Expiry', `${formatDate(it.exp)} (${expiryLabel(daysLeft(it.exp)).toLowerCase()})`]);
  if (it.note) facts.push(['Note', it.note]);
  setChildren($('qFacts'), facts.map(([a, b]) => h('div', {}, h('span', {}, a), h('b', {}, b))));
}
export function openQuick(id) { quickId = id; refreshQuick(); openSheet('quick'); }
function closeQuick() { quickId = null; closeSheet('quick'); }

/* ---------- full form ---------- */
let editing = null;
let formLevel = PLENTY;

function setFormLevel(l) { formLevel = l; setChildren($('fLevels'), levelButtons(l, 'data-fl')); }

export function openForm(item, defaultCat) {
  editing = item?.id ?? null;
  const d = item ?? { name: '', alt: '', lvl: PLENTY, qty: null, unit: 'pcs', cat: defaultCat || 'Pantry', exp: '', note: '' };
  $('fTitle').textContent = item ? 'Edit item' : 'Add item';
  $('fName').value = d.name; $('fAlt').value = d.alt; $('fQty').value = d.qty ?? '';
  $('fUnit').value = d.unit; $('fCat').value = d.cat; $('fExp').value = d.exp; $('fNote').value = d.note;
  setFormLevel(d.lvl);
  $('fDel').hidden = !item;
  openSheet('sheet');
  if (!item) setTimeout(() => $('fName').focus(), 60);
}
function closeForm() { editing = null; closeSheet('sheet'); }

/* ---------- staples ---------- */
function openStarter() {
  const have = new Set(store.all().map(i => i.name.toLowerCase()));
  const picks = STAPLES.filter(([n]) => !have.has(n.toLowerCase()))
    .map(([n]) => h('button', { type: 'button', class: 'chip', dataset: { pick: n }, 'aria-pressed': 'false' }, n));
  setChildren($('picks'), picks.length ? picks : h('p', { class: 'note' }, 'You already have all of these.'));
  openSheet('starter');
}

/* ---------- backup ---------- */
let restoreArmed = false;
function openBackup() {
  restoreArmed = false;
  $('bMsg').textContent = '';
  $('bRestore').textContent = 'Replace my list with this backup';
  openSheet('backup');
}

export function initSheets() {
  setChildren($('fUnit'), UNITS.map(u => h('option', {}, u)));
  setChildren($('fCat'), CATEGORIES.map(c => h('option', {}, c)));

  // quick
  $('qDone').addEventListener('click', closeQuick);
  $('qEdit').addEventListener('click', () => { const it = store.get(quickId); closeQuick(); if (it) openForm(it); });
  $('qLevels').addEventListener('click', e => {
    const b = e.target.closest('[data-ql]');
    const it = store.get(quickId);
    if (b && it && +b.dataset.ql !== it.lvl) store.upsert({ ...it, lvl: +b.dataset.ql });
  });

  // form
  $('fLevels').addEventListener('click', e => { const b = e.target.closest('[data-fl]'); if (b) setFormLevel(+b.dataset.fl); });
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    if (!$('fName').value.trim()) { $('fName').focus(); return; }
    const old = editing ? store.get(editing) : {};
    store.upsert({
      ...old, id: editing ?? undefined,
      name: $('fName').value, alt: $('fAlt').value, lvl: formLevel, qty: $('fQty').value,
      unit: $('fUnit').value, cat: $('fCat').value, exp: $('fExp').value, note: $('fNote').value,
    });
    closeForm();
  });
  $('fCancel').addEventListener('click', closeForm);
  $('fDel').addEventListener('click', () => {
    const it = store.get(editing);
    if (!it) return;
    store.remove(it.id);
    closeForm();
    toast(`Deleted ${it.name}`, () => store.upsert(it));
  });

  // staples
  $('picks').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (b) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  });
  $('stCancel').addEventListener('click', () => closeSheet('starter'));
  $('stAdd').addEventListener('click', () => {
    for (const b of $('picks').querySelectorAll('[aria-pressed="true"]')) {
      const s = STAPLES.find(([n]) => n === b.dataset.pick);
      if (s) store.upsert({ name: s[0], cat: s[1], lvl: PLENTY });
    }
    closeSheet('starter');
  });

  // backup
  $('openBackup').addEventListener('click', openBackup);
  $('bClose').addEventListener('click', () => closeSheet('backup'));
  $('bCopy').addEventListener('click', () => {
    const n = store.all().length;
    navigator.clipboard?.writeText(encode(store.all()))
      .then(() => { $('bMsg').textContent = `Copied a backup of ${n} items. Paste it into Notes to keep it safe.`; },
        () => { $('bMsg').textContent = 'Copy was blocked. Try again.'; });
  });
  $('bIn').addEventListener('input', () => { restoreArmed = false; $('bRestore').textContent = 'Replace my list with this backup'; });
  $('bRestore').addEventListener('click', () => {
    let list;
    try { list = decode($('bIn').value); } catch (err) {
      $('bMsg').textContent = err instanceof BackupError ? err.message : 'That backup code could not be read.';
      return;
    }
    if (!restoreArmed) {
      restoreArmed = true;
      $('bRestore').textContent = `Yes, replace with ${list.length} items`;
      $('bMsg').textContent = `This replaces your current ${store.all().length} items. Tap again to confirm.`;
      return;
    }
    const before = store.all();
    store.replaceAll(list);
    $('bIn').value = '';
    closeSheet('backup');
    toast(`Restored ${list.length} items`, () => store.replaceAll(before));
  });

  // close any sheet by tapping the dimmed area or pressing Escape
  for (const id of ['quick', 'sheet', 'starter', 'backup']) {
    $(id).addEventListener('click', e => { if (e.target.id === id) id === 'quick' ? closeQuick() : id === 'sheet' ? closeForm() : closeSheet(id); });
  }
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeQuick(); closeForm(); closeSheet('starter'); closeSheet('backup'); }
  });

  return { openStarter };
}
