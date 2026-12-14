import { formatMoney } from './money';

// Intl may use a no-break or narrow no-break space between code and amount.
const n = (s: string) => s.replace(/[  ]/g, ' ');

test('shows EGP code, grouping, no decimals', () => {
  expect(n(formatMoney({ amount_minor: 1_200_000, currency: 'EGP' }))).toBe('EGP 12,000');
});
