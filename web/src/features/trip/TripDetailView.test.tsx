import { screen } from '@testing-library/react';
import { createMockApi } from '@/api/mock/mock-api';
import { renderWithIntl } from '@/test/render';
import { TripDetailView } from './TripDetailView';
import { TripGallery } from './TripGallery';

const now = new Date('2027-03-01T10:00:00+02:00');
const api = createMockApi({ now: () => now });

test('states the all-in price, inclusions, rules and policy', async () => {
  const trip = await api.getTrip('sea-breeze-fishing', { date: '2027-03-10', group_size: 6 });
  renderWithIntl(<TripDetailView trip={trip} query={{ date: '2027-03-10', group_size: 6 }} now={now} />);
  expect(screen.getByRole('heading', { level: 1, name: 'Sea Breeze' })).toBeInTheDocument();
  expect(screen.getByText('This price is all-in: fuel, crew and everything listed below. Nothing is added on the day.')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'What’s included' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Boat rules' })).toBeInTheDocument();
  expect(screen.getByText(/Free cancellation up to 72 hours before departure/)).toBeInTheDocument();
  expect(screen.getByText('Hook’d Verified · checked on Fri 12 Feb 2027')).toBeInTheDocument();
  expect(screen.getByText(/EGP\s2,400/)).toBeInTheDocument();   // deposit
  expect(screen.getByText(/EGP\s9,600/)).toBeInTheDocument();   // balance
});
test('unverified boat says so', async () => {
  const trip = await api.getTrip('nour-giftun', { date: '2027-03-10', group_size: 6 });
  renderWithIntl(<TripDetailView trip={trip} query={{ date: '2027-03-10', group_size: 6 }} now={now} />);
  expect(screen.getByText('Owner-attested — not yet checked by Hook’d')).toBeInTheDocument();
});
test('booked date hides the CTA', async () => {
  const trip = await api.getTrip('sea-breeze-fishing', { date: '2027-03-20', group_size: 6 });
  renderWithIntl(<TripDetailView trip={trip} query={{ date: '2027-03-20', group_size: 6 }} now={now} />);
  expect(screen.getByText('This boat is already booked on Sat 20 Mar 2027.')).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Request to book' })).toBeNull();
});
test('gallery lazy-loads beyond the first three', async () => {
  const trip = await api.getTrip('sea-breeze-fishing', { date: '2027-03-10', group_size: 6 });
  renderWithIntl(<TripGallery photos={trip.photos} />);
  expect(document.querySelectorAll('img[loading="lazy"]')).toHaveLength(2);
});
