// Feature: quick-add staples. Tick common items to add them in one go.

import { PLENTY } from '../../core/config.js';
import { h, setChildren, createSheet } from '../../core/dom.js';
import * as store from '../../core/store.js';
import * as events from '../../core/events.js';

export const STAPLES = Object.freeze([
  ['Rice', 'Pantry'], ['Wheat flour', 'Pantry'], ['Sugar', 'Pantry'], ['Salt', 'Spices'],
  ['Cooking oil', 'Pantry'], ['Lentils', 'Pantry'], ['Tea', 'Pantry'], ['Coffee', 'Pantry'],
  ['Milk', 'Fridge'], ['Eggs', 'Fridge'], ['Butter', 'Fridge'], ['Yogurt', 'Fridge'],
  ['Bread', 'Pantry'], ['Onions', 'Produce'], ['Potatoes', 'Produce'], ['Tomatoes', 'Produce'],
  ['Garlic', 'Produce'], ['Ginger', 'Produce'], ['Turmeric', 'Spices'], ['Chilli powder', 'Spices'],
  ['Cumin', 'Spices'], ['Frozen peas', 'Freezer'], ['Dish soap', 'Cleaning'], ['Shampoo', 'Personal care'],
]);

function init() {
  const sheet = createSheet({ label: 'Quick add staples' });
  const picks = h('div', { class: 'picks' });
  setChildren(sheet.panel, h('h2', {}, 'Quick add staples'),
    h('p', { class: 'note intro' }, 'Tap what you have at home. You can add details afterwards.'), picks,
    h('div', { class: 'row' }, h('span', { class: 'grow' }),
      h('button', { class: 'btn s', type: 'button', onclick: () => sheet.close() }, 'Cancel'),
      h('button', { class: 'btn p', type: 'button', onclick: add }, 'Add selected')));

  function add() {
    for (const b of picks.querySelectorAll('[aria-pressed="true"]')) {
      const s = STAPLES.find(([n]) => n === b.dataset.pick);
      if (s) store.upsert({ name: s[0], cat: s[1], lvl: PLENTY });
    }
    sheet.close();
  }

  events.on('staples:open', () => {
    const have = new Set(store.all().map(i => i.name.toLowerCase()));
    const left = STAPLES.filter(([n]) => !have.has(n.toLowerCase())).map(([n]) =>
      h('button', { type: 'button', class: 'chip', dataset: { pick: n }, 'aria-pressed': 'false',
        onclick: e => e.currentTarget.setAttribute('aria-pressed', String(e.currentTarget.getAttribute('aria-pressed') !== 'true')) }, n));
    setChildren(picks, left.length ? left : h('p', { class: 'note' }, 'You already have all of these.'));
    sheet.open();
  });
}

export default {
  name: 'staples',
  style: new URL('./style.css', import.meta.url),
  actions: [{ place: 'empty', label: 'Quick add staples', event: 'staples:open' }],
  init,
};
