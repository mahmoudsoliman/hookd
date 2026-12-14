import { screen } from '@testing-library/react';
import { createMockApi } from '@/api/mock/mock-api';
import { renderWithIntl } from '@/test/render';
import { ConfirmationView } from './ConfirmationView';

const api = createMockApi({ now: () => new Date('2027-03-01T10:00:00+02:00') });

test('requested shows the waiting message with the reply window', async () => {
  renderWithIntl(<ConfirmationView booking={await api.getBooking('HK-DEMO1', 'demo-token')} />);
  expect(screen.getByRole('heading', { name: 'Waiting for owner — you’ll hear back within 12 hours' })).toBeInTheDocument();
  expect(screen.getByText('HK-DEMO1')).toBeInTheDocument();
  expect(screen.getByText(/You’ll get an SMS at .* and an email at/)).toBeInTheDocument();
});
test('confirmed lists everything P0-5 requires', async () => {
  renderWithIntl(<ConfirmationView booking={await api.getBooking('HK-DEMO2', 'demo-token')} />);
  expect(screen.getByRole('heading', { name: 'Your boat is booked' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '+20 100 123 4567' })).toHaveAttribute('href', 'tel:+201001234567');
  expect(screen.getByText('Captain Hassan')).toBeInTheDocument();
  expect(screen.getByText(/Sat 27 Mar 2027/)).toBeInTheDocument();
  expect(screen.getByText(/09:00 – 17:00/)).toBeInTheDocument();
  expect(screen.getByText(/Deposit paid/)).toBeInTheDocument();
  expect(screen.getByText(/Balance due to the captain on the day/)).toBeInTheDocument();
  expect(screen.getByText(/EGP\s14,400/)).toBeInTheDocument();       // 18,000 − 3,600
  expect(screen.getByText(/Free cancellation up to 72 hours before departure/)).toBeInTheDocument();
});
test('declined offers other boats that day', async () => {
  renderWithIntl(<ConfirmationView booking={await api.getBooking('HK-DEMO3', 'demo-token')} />);
  expect(screen.getByText('You haven’t been charged anything.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'See other boats that day' }))
    .toHaveAttribute('href', expect.stringContaining('/en/search?city=hurghada&date=2027-03-12'));
});
