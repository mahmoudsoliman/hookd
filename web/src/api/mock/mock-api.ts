import { getNow } from '@/lib/config';
import { addDays, tomorrowInCairo } from '@/lib/time';
import { ApiError } from '../errors';
import type { HookdApi, Money, SearchParams, TripDetail, TripSummary } from '../types';
import { cities, confirmedBlocks, DEPOSIT_PERCENT, tripBoat, trips, type CatalogTrip } from './fixtures';

const NEAREST_DATES_WINDOW = 7;
const NEAREST_DATES_MAX = 3;

interface MockApiOptions {
  now?: () => Date;
  latencyMs?: number;
}

const isBlocked = (trip: CatalogTrip, date: string) =>
  confirmedBlocks.some((b) => b.boat === tripBoat.get(trip.id) && b.date === date);

const toSummary = (t: CatalogTrip): TripSummary => ({
  id: t.id,
  boat_name: t.boat_name,
  trip_type: t.trip_type,
  city: t.city,
  capacity: t.capacity,
  duration_hours: t.duration_hours,
  price: t.price,
  verified: t.verified,
  cover_photo: t.cover_photo,
});

const percentOf = (m: Money, percent: number): Money => ({
  amount_minor: Math.round((m.amount_minor * percent) / 100),
  currency: m.currency,
});

function matches({ city, date, group_size }: SearchParams): CatalogTrip[] {
  return trips.filter((t) => t.city === city && t.capacity >= group_size && !isBlocked(t, date));
}

export function createMockApi(opts: MockApiOptions = {}): HookdApi {
  const now = opts.now ?? getNow;
  const latencyMs = opts.latencyMs ?? Number(process.env.NEXT_PUBLIC_MOCK_LATENCY_MS ?? 0);

  // Callers get copies, so they can't mutate the fixtures.
  async function respond<T>(value: T): Promise<T> {
    if (latencyMs > 0) await new Promise((r) => setTimeout(r, latencyMs));
    return structuredClone(value);
  }

  function nearestDates(p: SearchParams): string[] {
    const someBoatFits = trips.some((t) => t.city === p.city && t.capacity >= p.group_size);
    if (!someBoatFits) return [];
    const earliest = tomorrowInCairo(now());
    const found: string[] = [];
    for (let k = 1; k <= NEAREST_DATES_WINDOW && found.length < NEAREST_DATES_MAX; k++) {
      for (const date of [addDays(p.date, -k), addDays(p.date, k)]) {
        if (found.length === NEAREST_DATES_MAX) break;
        if (date < earliest) continue;
        if (matches({ ...p, date }).length > 0) found.push(date);
      }
    }
    return found.sort();
  }

  return {
    getCities: () => respond(cities),

    search(p) {
      const found = matches(p);
      return respond({
        trips: found.map(toSummary),
        nearest_dates: found.length > 0 ? [] : nearestDates(p),
      });
    },

    async getTrip(id, { date, group_size }) {
      if (!date || !group_size) {
        throw new ApiError(400, 'date_and_group_size_required');
      }
      const trip = trips.find((t) => t.id === id);
      if (!trip) throw new ApiError(404, 'not_found');

      const deposit = percentOf(trip.price, DEPOSIT_PERCENT);
      const detail: TripDetail = {
        ...trip,
        availability:
          trip.capacity < group_size ? 'group_too_large' : isBlocked(trip, date) ? 'booked' : 'available',
        deposit,
        balance_due: { amount_minor: trip.price.amount_minor - deposit.amount_minor, currency: trip.price.currency },
      };
      return respond(detail);
    },
  };
}
