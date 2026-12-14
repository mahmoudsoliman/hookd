import { screen, within } from '@testing-library/react';
import { createMockApi } from '@/api/mock/mock-api';
import { renderWithIntl } from '@/test/render';
import { SearchResults } from './SearchResults';

// Data from the mock keeps the test in sync with the fixtures.
const api = createMockApi({ now: () => new Date('2027-03-01T10:00:00+02:00') });

test('card shows the P0-1 fields and links with the query', async () => {
  const response = await api.search({ city: 'hurghada', date: '2027-03-10', group_size: 6 });
  renderWithIntl(<SearchResults query={{ city: 'hurghada', date: '2027-03-10', group_size: 6 }} response={response} />);
  const cards = screen.getAllByTestId('trip-card');
  expect(cards).toHaveLength(4);
  const first = within(cards[0]);
  expect(first.getByText('Sea Breeze')).toBeInTheDocument();
  expect(first.getByText('Fishing trip')).toBeInTheDocument();
  expect(first.getByText('Up to 12 guests')).toBeInTheDocument();
  expect(first.getByText('6 hours')).toBeInTheDocument();
  expect(first.getByText(/EGP\s12,000/)).toBeInTheDocument();
  expect(first.getByText('Hook’d Verified')).toBeInTheDocument();
  expect(cards[0]).toHaveAttribute('href', '/en/trips/sea-breeze-fishing?date=2027-03-10&group_size=6');
  expect(within(cards[2]).queryByText('Hook’d Verified')).toBeNull();
});
test('empty result offers nearest dates', () => {
  renderWithIntl(<SearchResults query={{ city: 'hurghada', date: '2027-03-20', group_size: 6 }}
    response={{ trips: [], nearest_dates: ['2027-03-18', '2027-03-19', '2027-03-21'] }} />);
  expect(screen.getByText('No boats are free on Sat 20 Mar 2027 for 6 guests.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Thu 18 Mar 2027' }))
    .toHaveAttribute('href', '/en/search?city=hurghada&date=2027-03-18&group_size=6');
});
test('group too large explains why', () => {
  renderWithIntl(<SearchResults query={{ city: 'hurghada', date: '2027-03-10', group_size: 21 }} response={{ trips: [], nearest_dates: [] }} />);
  expect(screen.getByText('No boat in Hurghada takes 21 guests. Try a smaller group.')).toBeInTheDocument();
});
