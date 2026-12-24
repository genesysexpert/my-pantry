// DOM helpers for every feature. Text always goes in as text nodes, never as
// HTML, so item names and notes can't inject markup or script.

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

/** Adds a feature's own stylesheet (a same-site file, allowed by the content policy). */
export function loadStyle(url) {
  const href = String(url);
  if (document.querySelector(`link[data-feature-style="${CSS.escape(href)}"]`)) return;
  document.head.append(h('link', { rel: 'stylesheet', href, dataset: { featureStyle: href } }));
}

const openSheets = [];
addEventListener('keydown', e => { if (e.key === 'Escape') openSheets.at(-1)?.close(); });

/**
 * A bottom sheet owned by one feature. Returns { panel, open, close }.
 * The feature fills `panel` with its own content.
 */
export function createSheet({ label, form = false, onClose }) {
  const panel = h(form ? 'form' : 'div', { class: 'panel', autocomplete: form ? 'off' : null });
  const root = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': label }, panel);
  const sheet = {
    panel,
    isOpen: () => root.classList.contains('open'),
    open() {
      if (!sheet.isOpen()) openSheets.push(sheet);
      root.classList.add('open');
    },
    close() {
      if (!sheet.isOpen()) return;
      root.classList.remove('open');
      openSheets.splice(openSheets.indexOf(sheet), 1);
      onClose?.();
    },
  };
  root.addEventListener('click', e => { if (e.target === root) sheet.close(); });
  document.body.append(root);
  return sheet;
}

let toastTimer;
export function toast(message, undo) {
  const box = $('toast');
  setChildren(box, h('span', {}, message),
    undo ? h('button', { type: 'button', onclick: () => { undo(); box.classList.remove('open'); } }, 'Undo') : null);
  box.classList.add('open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('open'), 6000);
}
