import { getNow } from './config';

test('getNow honours NEXT_PUBLIC_MOCK_NOW', () => {
  expect(getNow().toISOString()).toBe('2027-03-01T08:00:00.000Z');
});
