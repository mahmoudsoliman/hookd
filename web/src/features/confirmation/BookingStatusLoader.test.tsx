import { screen } from '@testing-library/react';
import { memoryStorage } from '@/api/mock/booking-store';
import { createMockApi } from '@/api/mock/mock-api';
import { renderWithIntl } from '@/test/render';
import { BookingStatusLoader } from './BookingStatusLoader';

const api = createMockApi({ now: () => new Date('2027-03-01T10:00:00+02:00'), storage: memoryStorage() });

test('bad token shows the not-found message', async () => {
  renderWithIntl(<BookingStatusLoader bookingRef="HK-DEMO1" token="nope" api={api} />);
  expect(await screen.findByRole('heading', { name: 'We couldn’t find this booking' })).toBeInTheDocument();
});
test('missing token shows the not-found message without calling the api', async () => {
  const spy = vi.spyOn(api, 'getBooking');
  renderWithIntl(<BookingStatusLoader bookingRef="HK-DEMO1" token="" api={api} />);
  expect(await screen.findByRole('heading', { name: 'We couldn’t find this booking' })).toBeInTheDocument();
  expect(spy).not.toHaveBeenCalled();
});
