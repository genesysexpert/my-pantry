// Feature: setup link. On the very first launch, loads the starter list that
// a private link carries after "#d=", then removes it from the address.

import { SETUP_FLAG } from '../../core/config.js';
import { decode } from '../../core/codec.js';
import { toast } from '../../core/dom.js';
import * as store from '../../core/store.js';

function init() {
  let storage;
  try { storage = window.localStorage; } catch { return; }
  if (!storage) return;
  const m = /#d=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (m && !store.all().length && !storage.getItem(SETUP_FLAG)) {
    try { store.replaceAll(decode(m[1])); } catch { toast('The setup link was damaged, so no items were loaded.'); }
  }
  try { storage.setItem(SETUP_FLAG, '1'); } catch { /* storage blocked */ }
  // In Safari the link must stay until it's added to the Home Screen;
  // once running as an installed app, drop it from the address.
  if (m && navigator.standalone) history.replaceState(null, '', location.pathname);
}

export default { name: 'setup-link', init };
