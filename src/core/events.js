// A tiny event bus. Features talk to each other only through these events,
// so no feature imports another feature.
//
// Events in use:
//   item:open   { id }   show the quick "how much is left" sheet
//   item:edit   { id }   show the full edit form
//   item:new    { cat? } show an empty edit form
//   staples:open         show the quick-add staples sheet
//   backup:open          show the backup sheet
//   status      text     show a line under the title

const handlers = new Map();

export function on(event, fn) {
  if (!handlers.has(event)) handlers.set(event, new Set());
  handlers.get(event).add(fn);
  return () => handlers.get(event).delete(fn);
}

export function emit(event, payload) {
  for (const fn of handlers.get(event) ?? []) fn(payload);
}
