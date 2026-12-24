// Feature: backup and restore. Copies the list as a code, and restores one
// after checking it (see core/codec.js).

import { encode, decode, BackupError } from '../../core/codec.js';
import { h, setChildren, createSheet, toast } from '../../core/dom.js';
import * as store from '../../core/store.js';
import * as events from '../../core/events.js';

function init() {
  let armed = false;
  const sheet = createSheet({ label: 'Backup' });
  const input = h('textarea', { class: 'code', rows: 3, spellcheck: 'false', autocapitalize: 'off' });
  const msg = h('p', { class: 'note', role: 'status' });
  const restoreBtn = h('button', { class: 'btn d', type: 'button', onclick: restore });
  const disarm = () => { armed = false; restoreBtn.textContent = 'Replace my list with this backup'; };

  setChildren(sheet.panel, h('h2', {}, 'Backup'),
    h('p', { class: 'note intro' }, 'Your list is saved only on this phone. Copy a backup code now and then, and keep it in Notes or send it to yourself.'),
    h('div', { class: 'row flush' }, h('button', { class: 'btn p', type: 'button', onclick: copy }, 'Copy backup code')),
    h('div', { class: 'q' }, 'Restore from a backup code'),
    h('label', {}, 'Paste the code here', input), msg,
    h('div', { class: 'row' }, restoreBtn, h('span', { class: 'grow' }),
      h('button', { class: 'btn s', type: 'button', onclick: () => sheet.close() }, 'Close')));
  input.addEventListener('input', disarm);

  function copy() {
    const n = store.all().length;
    navigator.clipboard?.writeText(encode(store.all())).then(
      () => { msg.textContent = `Copied a backup of ${n} items. Paste it into Notes to keep it safe.`; },
      () => { msg.textContent = 'Copy was blocked. Try again.'; });
  }

  function restore() {
    let list;
    try { list = decode(input.value); } catch (err) {
      msg.textContent = err instanceof BackupError ? err.message : 'That backup code could not be read.';
      return;
    }
    if (!armed) {
      armed = true;
      restoreBtn.textContent = `Yes, replace with ${list.length} items`;
      msg.textContent = `This replaces your current ${store.all().length} items. Tap again to confirm.`;
      return;
    }
    const before = store.all();
    store.replaceAll(list);
    input.value = '';
    sheet.close();
    toast(`Restored ${list.length} items`, () => store.replaceAll(before));
  }

  events.on('backup:open', () => { msg.textContent = ''; disarm(); sheet.open(); });
}

export default {
  name: 'backup',
  style: new URL('./style.css', import.meta.url),
  actions: [{ place: 'footer', label: 'Backup and restore', event: 'backup:open' }],
  init,
};
