import { formatMoney } from '../money.js';

/** Fields compared between two sets of terms (proposal vs contract, or v1 vs v2). */
const FIELDS = [
  { key: 'arrival', label: 'Arrival' },
  { key: 'rooms', label: 'Rooms' },
  { key: 'nights', label: 'Nights' },
  {
    key: 'roomNights',
    label: 'Room nights',
    derive: (t) => (t.rooms != null && t.nights != null ? t.rooms * t.nights : undefined),
  },
  { key: 'total', label: 'Total', money: true },
  { key: 'eventsGuarantee', label: 'Events guarantee', money: true },
  {
    key: 'cancellation',
    label: 'Cancellation terms',
    format: (scale) => scale.map((s) => `${s.percent}% within ${s.daysBefore} days`).join(', '),
  },
];

/**
 * List what changed between two sets of terms.
 * Returns [{ field, type: 'added' | 'removed' | 'changed', text }].
 */
export function diffTerms(before = {}, after = {}) {
  const currency = after.currency ?? before.currency;
  const changes = [];

  for (const field of FIELDS) {
    const a = valueOf(field, before);
    const b = valueOf(field, after);
    if (isSame(a, b)) continue;

    const show = (v) => display(field, v, currency);
    if (a === undefined) {
      changes.push({ field: field.key, type: 'added', text: `${field.label} added: ${show(b)}` });
    } else if (b === undefined) {
      changes.push({ field: field.key, type: 'removed', text: `${field.label} removed (was ${show(a)})` });
    } else {
      changes.push({ field: field.key, type: 'changed', text: `${field.label}: ${show(a)} → ${show(b)}` });
    }
  }
  return changes;
}

function valueOf(field, terms) {
  const v = field.derive ? field.derive(terms) : terms[field.key];
  return v ?? undefined; // treat null like missing
}

function isSame(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function display(field, value, currency) {
  if (field.money) return formatMoney(value, currency);
  if (field.format) return field.format(value);
  return String(value);
}
