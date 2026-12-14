import { parseSearchQuery } from './search-params';

const now = new Date('2027-03-01T10:00:00+02:00');
test('valid query', () => {
  expect(parseSearchQuery({ city: 'hurghada', date: '2027-03-10', group_size: '6' }, now))
    .toEqual({ ok: true, value: { city: 'hurghada', date: '2027-03-10', group_size: 6 } });
});
test.each([
  [{ city: 'hurghada', group_size: '6' }, { date: 'missing' }],
  [{ city: 'hurghada', date: '2027-03-01', group_size: '6' }, { date: 'too_soon' }],
  [{ city: 'hurghada', date: '2027-02-30', group_size: '6' }, { date: 'invalid' }],
  [{ city: 'cairo', date: '2027-03-10', group_size: '6' }, { city: 'invalid' }],
  [{ city: 'hurghada', date: '2027-03-10', group_size: '0' }, { group_size: 'invalid' }],
  [{ city: 'hurghada', date: '2027-03-10', group_size: '41' }, { group_size: 'invalid' }],
  [{ city: 'hurghada', date: '2027-03-10', group_size: '2.5' }, { group_size: 'invalid' }],
  [{ city: 'hurghada', date: '2027-03-10', group_size: 'abc' }, { group_size: 'invalid' }],
])('rejects %o', (sp, errors) => {
  const r = parseSearchQuery(sp, now);
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.errors).toEqual(errors);
});
test('keeps valid parts when invalid', () => {
  const r = parseSearchQuery({ city: 'el-gouna', date: 'x', group_size: '4' }, now);
  expect(!r.ok && r.values).toEqual({ city: 'el-gouna', group_size: 4 });
});
test('repeated params use the first', () => {
  expect(parseSearchQuery({ city: ['hurghada', 'el-gouna'], date: '2027-03-10', group_size: '2' }, now).ok).toBe(true);
});
test('city optional for trip pages', () => {
  expect(parseSearchQuery({ date: '2027-03-10', group_size: '2' }, now, { requireCity: false }).ok).toBe(true);
});
