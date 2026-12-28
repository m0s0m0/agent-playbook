/**
 * Format an integer amount of minor units (cents) for display.
 * formatMoney(7396500, 'EUR') -> 'EUR 73,965'
 */
export function formatMoney(minor, currency = 'EUR') {
  if (!Number.isInteger(minor)) {
    throw new TypeError('Money must be an integer number of minor units');
  }
  const major = minor / 100;
  return `${currency} ${major.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}
