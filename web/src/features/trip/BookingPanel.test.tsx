import { screen } from '@testing-library/react';
import { createMockApi } from '@/api/mock/mock-api';
import { renderWithIntl } from '@/test/render';
import { BookingPanel } from './BookingPanel';

const now = new Date('2027-03-01T10:00:00+02:00');
const api = createMockApi({ now: () => now });

test('departures under 24h are disabled; CTA carries the chosen time', async () => {
  const trip = await api.getTrip('sea-breeze-fishing', { date: '2027-03-02', group_size: 6 });
  renderWithIntl(<BookingPanel trip={trip} query={{ date: '2027-03-02', group_size: 6 }} now={new Date('2027-03-01T10:00:00+02:00')} />);
  expect(screen.getByRole('radio', { name: /06:00/ })).toBeDisabled();
  expect(screen.getByText('Less than 24 hours away')).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /13:00/ })).toBeChecked();
  expect(screen.getByRole('link', { name: 'Request to book' }))
    .toHaveAttribute('href', '/en/trips/sea-breeze-fishing/checkout?date=2027-03-02&group_size=6&departure=13%3A00');
});
