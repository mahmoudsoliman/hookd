import { addHours, formatTime, formatTripDate, isBookable, tomorrowInCairo } from './time';

test('tomorrow is computed in Cairo, not UTC', () => {
  expect(tomorrowInCairo(new Date('2027-03-01T23:30:00Z'))).toBe('2027-03-03');
});
test('24h cutoff is inclusive', () => {
  const now = new Date('2027-03-01T10:00:00+02:00');
  expect(isBookable('2027-03-02', '09:00', now)).toBe(false);
  expect(isBookable('2027-03-02', '10:00', now)).toBe(true);
});
test('formats', () => {
  expect(formatTripDate('2027-03-20')).toBe('Sat 20 Mar 2027');
  expect(formatTime('06:00')).toBe('06:00');
  expect(addHours('06:00', 6)).toBe('12:00');
});
