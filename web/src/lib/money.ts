import type { Money } from '@/api/types';

/** "EGP 12,000": whole pounds, currency code, en-GB grouping. */
export function formatMoney(m: Money): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: m.currency,
    currencyDisplay: 'code',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(m.amount_minor / 100);
}
