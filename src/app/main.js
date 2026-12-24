// Entry point: checks it isn't framed, loads the saved list, builds the frame
// and starts every feature.

import features from './features.js';
import { startShell } from './shell.js';
import * as store from '../core/store.js';
import * as events from '../core/events.js';

// Refuse to run inside someone else's frame (clickjacking).
if (window.top !== window.self) {
  document.body.replaceChildren(document.createTextNode('My Pantry can only be opened directly.'));
  throw new Error('framed');
}

store.setErrorHandler(msg => events.emit('status', msg));
store.load();
startShell(features);
for (const f of features) f.init?.();

events.emit('status', navigator.standalone
  ? 'Saved on this phone. Tap any item to update how much is left.'
  : 'Tip: tap Share, then Add to Home Screen, to use this as an app.');

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
