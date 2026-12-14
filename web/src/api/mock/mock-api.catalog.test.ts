import type { SearchResponse } from '../types';
import { createMockApi } from './mock-api';

const now = () => new Date('2027-03-01T10:00:00+02:00');
const api = createMockApi({ now });
const ids = (r: SearchResponse) => r.trips.map((t) => t.id);

test('returns city trips that fit the group, fixture order', async () => {
  const r = await api.search({ city: 'hurghada', date: '2027-03-10', group_size: 6 });
  expect(ids(r)).toEqual(['sea-breeze-fishing', 'sea-breeze-sunset', 'nour-giftun', 'captain-adel-private']);
  expect(r.nearest_dates).toEqual([]);
});
test('drops boats smaller than the group', async () => {
  expect(ids(await api.search({ city: 'hurghada', date: '2027-03-10', group_size: 15 }))).toEqual(['nour-giftun']);
});
test('blocks only the booked boat', async () => {
  expect(ids(await api.search({ city: 'el-gouna', date: '2027-03-14', group_size: 4 }))).toEqual(['gouna-star-fishing']);
});
test('fully booked date suggests nearest dates', async () => {
  expect(await api.search({ city: 'hurghada', date: '2027-03-20', group_size: 6 }))
    .toEqual({ trips: [], nearest_dates: ['2027-03-18', '2027-03-19', '2027-03-21'] });
});
test('nearest dates never fall before tomorrow', async () => {
  expect((await api.search({ city: 'hurghada', date: '2027-03-03', group_size: 2 })).nearest_dates)
    .toEqual(['2027-03-02', '2027-03-04', '2027-03-05']);
});
test('group larger than every boat suggests no dates', async () => {
  expect(await api.search({ city: 'hurghada', date: '2027-03-10', group_size: 21 })).toEqual({ trips: [], nearest_dates: [] });
});
test('trip detail needs date and group size', async () => {
  await expect(api.getTrip('sea-breeze-fishing', { date: '2027-03-10' }))
    .rejects.toMatchObject({ status: 400, code: 'date_and_group_size_required' });
});
test('unknown trip is 404', async () => {
  await expect(api.getTrip('nope', { date: '2027-03-10', group_size: 2 })).rejects.toMatchObject({ status: 404, code: 'not_found' });
});
test('trip detail carries deposit, balance, photos and verification', async () => {
  const t = await api.getTrip('sea-breeze-fishing', { date: '2027-03-10', group_size: 6 });
  expect(t.price.amount_minor).toBe(1_200_000);
  expect(t.deposit.amount_minor).toBe(240_000);
  expect(t.balance_due.amount_minor).toBe(960_000);
  expect(t.verification).toEqual({ verified_on: '2027-02-12' });
  expect(t.availability).toBe('available');
  expect(t.photos).toHaveLength(5);
  expect(t.photos[0].url).toBe('/images/boats/sea-breeze.jpg');
});
test('availability reflects bookings and capacity', async () => {
  expect((await api.getTrip('sea-breeze-fishing', { date: '2027-03-20', group_size: 6 })).availability).toBe('booked');
  expect((await api.getTrip('gouna-star-fishing', { date: '2027-03-10', group_size: 7 })).availability).toBe('group_too_large');
});
