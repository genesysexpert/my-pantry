// Small DOM helpers. All text goes in through text nodes, never as HTML,
// so item names and notes can't inject markup or script.

export const $ = id => document.getElementById(id);

/**
 * h('button', { class: 'x', dataset: { id }, onclick }, 'text', child)
 * Attributes are set as attributes; on* functions become listeners.
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function setChildren(el, ...children) {
  el.replaceChildren();
  append(el, children);
}

export function openSheet(id) { $(id).classList.add('open'); }
export function closeSheet(id) { $(id).classList.remove('open'); }

let toastTimer;
export function toast(message, undo) {
  const btn = $('tUndo');
  $('tMsg').textContent = message;
  btn.hidden = !undo;
  btn.onclick = () => { undo?.(); $('toast').classList.remove('open'); };
  $('toast').classList.add('open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('open'), 6000);
}
