import { TZDate } from '@date-fns/tz';

// Dates are 'YYYY-MM-DD' and times 'HH:mm', both Cairo local. Rules run in Cairo
// whatever the device's time zone.
const CAIRO = 'Africa/Cairo';
const DAY_MS = 24 * 60 * 60 * 1000;

const pad = (n: number) => String(n).padStart(2, '0');

function parseDate(date: string): [number, number, number] {
  const [y, m, d] = date.split('-').map(Number);
  return [y, m, d];
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = parseDate(date);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function tomorrowInCairo(now: Date): string {
  const cairo = new TZDate(now, CAIRO);
  return addDays(`${cairo.getFullYear()}-${pad(cairo.getMonth() + 1)}-${pad(cairo.getDate())}`, 1);
}

export function departureInstant(date: string, time: string): Date {
  const [y, m, d] = parseDate(date);
  const [hh, mm] = time.split(':').map(Number);
  return new TZDate(y, m - 1, d, hh, mm, CAIRO);
}

/** Requests are only possible for departures at least 24 hours away. */
export function isBookable(date: string, time: string, now: Date): boolean {
  return departureInstant(date, time).getTime() - now.getTime() >= DAY_MS;
}

/** "Sat 20 Mar 2027" */
export function formatTripDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: CAIRO,
  })
    .format(departureInstant(date, '12:00'))
    .replace(/,/g, '');
}

/** "06:00" */
export function formatTime(time: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: CAIRO,
  }).format(departureInstant('2027-01-01', time));
}

/** End time of a trip: '06:00' + 6 → '12:00'. */
export function addHours(time: string, hours: number): string {
  const [hh, mm] = time.split(':').map(Number);
  const total = (hh * 60 + mm + hours * 60) % (24 * 60);
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}
