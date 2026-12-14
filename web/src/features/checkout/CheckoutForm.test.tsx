import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NextIntlClientProvider } from 'next-intl';
import { renderToString } from 'react-dom/server';
import { memoryStorage } from '@/api/mock/booking-store';
import { createMockApi } from '@/api/mock/mock-api';
import type { HookdApi, TripDetail } from '@/api/types';
import { renderWithIntl } from '@/test/render';
import messages from '../../../messages/en.json';
import { CheckoutForm } from './CheckoutForm';

const now = () => new Date('2027-03-01T10:00:00+02:00');
let api: HookdApi;
let trip: TripDetail;
beforeEach(async () => {
  api = createMockApi({ now, storage: memoryStorage() });
  trip = await api.getTrip('sea-breeze-fishing', { date: '2027-03-10', group_size: 6 });
});

const query = { date: '2027-03-10', group_size: 6, departure: '06:00' };
const fill = async (o: { mobile?: string } = {}) => {
  const u = userEvent.setup();
  await u.type(screen.getByLabelText('Full name'), 'Mona Adel');
  await u.type(screen.getByLabelText('Mobile number'), o.mobile ?? '01012345678');
  await u.type(screen.getByLabelText('Email'), 'mona@example.com');
  await u.click(screen.getByLabelText('I accept the cancellation policy'));
  return u;
};
const submit = () => screen.getByRole('button', { name: 'Send booking request' });

test('shows every validation message and creates nothing', async () => {
  const spy = vi.spyOn(api, 'createBooking');
  renderWithIntl(<CheckoutForm trip={trip} query={query} api={api} onDone={vi.fn()} />);
  await userEvent.click(submit());
  for (const m of ['Enter your full name', 'Enter an Egyptian mobile number starting with 010, 011, 012 or 015',
    'Enter a valid email', 'Accept the cancellation policy to continue']) expect(screen.getByText(m)).toBeInTheDocument();
  expect(screen.getByLabelText('Full name')).toHaveFocus();
  expect(spy).not.toHaveBeenCalled();
});
test('Arabic-Indic digits are accepted, request goes straight to confirmation', async () => {
  const spy = vi.spyOn(api, 'createBooking');
  const onDone = vi.fn();
  renderWithIntl(<CheckoutForm trip={trip} query={query} api={api} onDone={onDone} />);
  const u = await fill({ mobile: '٠١٠١٢٣٤٥٦٧٨' });
  await u.click(submit());
  expect(spy).toHaveBeenCalledWith(expect.objectContaining({ mobile: '01012345678', language: 'en', departure_time: '06:00', accepted_policy: true }),
    { idempotencyKey: expect.any(String) });
  await waitFor(() => expect(onDone).toHaveBeenCalledWith(expect.stringMatching(/^\/en\/bookings\/HK-[A-Z0-9]{5}\?token=/)));
});
test('double click sends one request', async () => {
  const spy = vi.spyOn(api, 'createBooking');
  renderWithIntl(<CheckoutForm trip={trip} query={query} api={api} onDone={vi.fn()} />);
  const u = await fill();
  await u.dblClick(submit());
  expect(spy).toHaveBeenCalledTimes(1);
});
test('slot taken shows a way back to results', async () => {
  renderWithIntl(<CheckoutForm trip={trip} query={{ ...query, date: '2027-03-20' }} api={api} onDone={vi.fn()} />);
  const u = await fill();
  await u.click(submit());
  expect(await screen.findByText('This boat was just booked for that day.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'See other boats' }))
    .toHaveAttribute('href', '/en/search?city=hurghada&date=2027-03-20&group_size=6');
});

test('before hydration the form can’t submit natively (contact details would land in the URL)', () => {
  const html = renderToString(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="Africa/Cairo">
      <CheckoutForm trip={trip} query={query} api={api} onDone={vi.fn()} />
    </NextIntlClientProvider>,
  );
  const host = document.createElement('div');
  host.innerHTML = html;
  expect(host.querySelector('button[type="submit"]')).toBeDisabled();
});
