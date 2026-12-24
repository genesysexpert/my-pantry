// Date helpers. Expiry dates are stored as local "YYYY-MM-DD" strings.

const DAY_MS = 86_400_000;

export function today(now = new Date()) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Parses "YYYY-MM-DD" as a local date, or returns null for anything else. */
export function parseDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === 'string' ? s : '');
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  // Reject dates that roll over, such as 2026-02-31.
  return d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
}

export function daysLeft(s, now) {
  const d = parseDate(s);
  return d ? Math.round((d - today(now)) / DAY_MS) : null;
}

export function formatDate(s) {
  const d = parseDate(s);
  return d ? d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
}

export function expiryLabel(n) {
  if (n < 0) return `Expired ${-n}d ago`;
  if (n === 0) return 'Expires today';
  if (n === 1) return 'Expires tomorrow';
  return `Expires in ${n} days`;
}
