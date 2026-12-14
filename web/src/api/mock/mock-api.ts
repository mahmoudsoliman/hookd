import { getNow, MAX_GROUP_SIZE, MIN_GROUP_SIZE } from '@/lib/config';
import { addDays, addHours, isBookable, tomorrowInCairo } from '@/lib/time';
import { isValidEmail, isValidName, normalizeEgyptianMobile } from '@/lib/validation';
import { ApiError } from '../errors';
import type {
  Booking,
  CreateBookingRequest,
  CreateBookingResponse,
  HookdApi,
  KeyValueStorage,
  Money,
  SearchParams,
  TripDetail,
  TripSummary,
} from '../types';
import { createBookingStore, type StoredBooking } from './booking-store';
import {
  cities,
  confirmedBlocks,
  DEMO_TOKEN,
  DEPOSIT_PERCENT,
  REPLY_WINDOW_HOURS,
  seedBookings,
  seedGuest,
  tripBoat,
  trips,
  type CatalogTrip,
} from './fixtures';

const NEAREST_DATES_WINDOW = 7;
const NEAREST_DATES_MAX = 3;

interface MockApiOptions {
  now?: () => Date;
  latencyMs?: number;
  storage?: KeyValueStorage;
}

const REF_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const DATE = /^\d{4}-\d{2}-\d{2}$/;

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

function depositAndBalance(price: Money): { deposit: Money; balance_due: Money } {
  const deposit = percentOf(price, DEPOSIT_PERCENT);
  return { deposit, balance_due: { amount_minor: price.amount_minor - deposit.amount_minor, currency: price.currency } };
}

function toBooking(
  trip: CatalogTrip,
  b: Pick<Booking, 'ref' | 'status' | 'language' | 'date' | 'departure_time' | 'group_size' | 'guest' | 'captain'>,
): Booking {
  return {
    ...b,
    trip: {
      id: trip.id,
      boat_name: trip.boat_name,
      trip_type: trip.trip_type,
      city: trip.city,
      duration_hours: trip.duration_hours,
      price: trip.price,
      cover_photo: trip.cover_photo,
      meeting_point: trip.meeting_point,
      inclusions: trip.inclusions,
      verified: trip.verified,
    },
    end_time: addHours(b.departure_time, trip.duration_hours),
    ...depositAndBalance(trip.price),
    reply_window_hours: REPLY_WINDOW_HOURS,
    cancellation_policy: trip.cancellation_policy,
  };
}

const findTrip = (id: string) => trips.find((t) => t.id === id);

const seeds = new Map(
  seedBookings.map(({ trip_id, ...seed }) => [
    seed.ref,
    toBooking(findTrip(trip_id)!, { ...seed, language: 'en', guest: seedGuest }),
  ]),
);

const responseFor = (b: StoredBooking): CreateBookingResponse => ({
  ref: b.ref,
  guest_token: b.guest_token,
  checkout_url: `/${b.language}/bookings/${b.ref}?token=${b.guest_token}`,
});

function matches({ city, date, group_size }: SearchParams): CatalogTrip[] {
  return trips.filter((t) => t.city === city && t.capacity >= group_size && !isBlocked(t, date));
}

export function createMockApi(opts: MockApiOptions = {}): HookdApi {
  const now = opts.now ?? getNow;
  const latencyMs = opts.latencyMs ?? Number(process.env.NEXT_PUBLIC_MOCK_LATENCY_MS ?? 0);
  const store = createBookingStore(opts.storage);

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
      const trip = findTrip(id);
      if (!trip) throw new ApiError(404, 'not_found');

      const detail: TripDetail = {
        ...trip,
        availability:
          trip.capacity < group_size ? 'group_too_large' : isBlocked(trip, date) ? 'booked' : 'available',
        ...depositAndBalance(trip.price),
      };
      return respond(detail);
    },

    async createBooking(req: CreateBookingRequest, { idempotencyKey }) {
      // A replayed key gets the stored response, before any validation.
      const replay = store.byIdempotencyKey(idempotencyKey);
      if (replay) return respond(responseFor(replay));

      const trip = findTrip(req.trip_id);
      if (!trip) throw new ApiError(404, 'not_found');

      const mobile = normalizeEgyptianMobile(req.mobile);
      const validGroup =
        Number.isInteger(req.group_size) && req.group_size >= MIN_GROUP_SIZE && req.group_size <= MAX_GROUP_SIZE;
      if (
        !isValidName(req.name) ||
        !mobile ||
        !isValidEmail(req.email) ||
        !req.accepted_policy ||
        !DATE.test(req.date) ||
        !validGroup ||
        !trip.departure_times.includes(req.departure_time)
      ) {
        throw new ApiError(422, 'invalid_request');
      }
      if (req.group_size > trip.capacity) throw new ApiError(422, 'group_too_large');
      if (!isBookable(req.date, req.departure_time, now())) throw new ApiError(422, 'too_soon');
      if (isBlocked(trip, req.date)) throw new ApiError(409, 'slot_unavailable');

      const booking: StoredBooking = {
        ...toBooking(trip, {
          ref: newRef(),
          status: 'requested',
          language: req.language,
          date: req.date,
          departure_time: req.departure_time,
          group_size: req.group_size,
          guest: { name: req.name.trim(), mobile, email: req.email.trim() },
          captain: null,
        }),
        guest_token: crypto.randomUUID(),
        idempotency_key: idempotencyKey,
      };
      store.put(booking);
      return respond(responseFor(booking));
    },

    async getBooking(ref, token) {
      const seed = seeds.get(ref);
      if (seed) {
        if (token !== DEMO_TOKEN) throw new ApiError(403, 'invalid_token');
        return respond(seed);
      }
      const stored = store.get(ref);
      if (!stored) throw new ApiError(404, 'not_found');
      if (stored.guest_token !== token) throw new ApiError(403, 'invalid_token');
      const { guest_token, idempotency_key, ...booking } = stored;
      return respond(booking);
    },
  };

  function newRef(): string {
    let ref: string;
    do {
      const chars = Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => REF_CHARS[n % REF_CHARS.length]);
      ref = `HK-${chars.join('')}`;
    } while (seeds.has(ref) || store.get(ref));
    return ref;
  }
}
