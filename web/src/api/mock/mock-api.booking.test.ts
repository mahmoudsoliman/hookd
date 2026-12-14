import type { CreateBookingRequest, HookdApi, KeyValueStorage } from '../types';
import { memoryStorage } from './booking-store';
import { createMockApi } from './mock-api';

const now = () => new Date('2027-03-01T10:00:00+02:00');
const req: CreateBookingRequest = { trip_id: 'sea-breeze-fishing', date: '2027-03-10', departure_time: '06:00',
  group_size: 6, name: 'Mona Adel', mobile: '01012345678', email: 'mona@example.com', language: 'en', accepted_policy: true };

let storage: KeyValueStorage;
let api: HookdApi;
beforeEach(() => {
  storage = memoryStorage();
  api = createMockApi({ now, storage });
});

test('creates a requested booking and points at its confirmation page', async () => {
  const res = await api.createBooking(req, { idempotencyKey: 'k1' });
  expect(res.ref).toMatch(/^HK-[A-Z0-9]{5}$/);
  expect(res.checkout_url).toBe(`/en/bookings/${res.ref}?token=${res.guest_token}`);
  const b = await api.getBooking(res.ref, res.guest_token);
  expect(b.status).toBe('requested');
  expect(b.deposit.amount_minor).toBe(240_000);
  expect(b.end_time).toBe('12:00');
  expect(b.reply_window_hours).toBe(12);
  expect(b.captain).toBeNull();
});
test('same idempotency key returns the same booking', async () => {
  const a = await api.createBooking(req, { idempotencyKey: 'k1' });
  const b = await api.createBooking(req, { idempotencyKey: 'k1' });
  expect(b.ref).toBe(a.ref);
});
test.each([
  [{ date: '2027-03-02', departure_time: '06:00' }, 422, 'too_soon'],
  [{ date: '2027-03-20' }, 409, 'slot_unavailable'],
  [{ group_size: 13 }, 422, 'group_too_large'],
  [{ mobile: '123' }, 422, 'invalid_request'],
  [{ email: '' }, 422, 'invalid_request'],
  [{ accepted_policy: false }, 422, 'invalid_request'],
  [{ departure_time: '08:00' }, 422, 'invalid_request'],
])('rejects %o', async (patch, status, code) => {
  await expect(api.createBooking({ ...req, ...patch }, { idempotencyKey: crypto.randomUUID() }))
    .rejects.toMatchObject({ status, code });
});
test('wrong token is 403, unknown ref is 404', async () => {
  const { ref } = await api.createBooking(req, { idempotencyKey: 'k2' });
  await expect(api.getBooking(ref, 'bad')).rejects.toMatchObject({ status: 403, code: 'invalid_token' });
  await expect(api.getBooking('HK-NOPE0', 'x')).rejects.toMatchObject({ status: 404 });
});
test('bookings survive a new api instance on the same storage (reload)', async () => {
  const { ref, guest_token } = await api.createBooking(req, { idempotencyKey: 'k3' });
  expect((await createMockApi({ now, storage }).getBooking(ref, guest_token)).ref).toBe(ref);
});
test('seeded confirmed booking exposes the captain', async () => {
  const b = await api.getBooking('HK-DEMO2', 'demo-token');
  expect(b.status).toBe('confirmed');
  expect(b.captain?.name).toBe('Captain Hassan');
});
