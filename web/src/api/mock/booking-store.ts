import type { Booking, KeyValueStorage } from '../types';

export type StoredBooking = Booking & { guest_token: string; idempotency_key: string };

const KEY = 'hookd.mock.bookings';

export function memoryStorage(): KeyValueStorage {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  };
}

/** sessionStorage in the browser, so mock bookings survive a reload; memory elsewhere. */
function defaultStorage(): KeyValueStorage {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) return window.sessionStorage;
  } catch {
    // Storage blocked (private mode, sandboxed frame): fall back to memory.
  }
  return memoryStorage();
}

/** Mock bookings, kept as one JSON blob keyed by ref. */
export function createBookingStore(storage: KeyValueStorage = defaultStorage()) {
  const read = (): Record<string, StoredBooking> => {
    try {
      return JSON.parse(storage.getItem(KEY) ?? '{}');
    } catch {
      return {};
    }
  };

  return {
    get: (ref: string): StoredBooking | undefined => read()[ref],
    put(b: StoredBooking): void {
      storage.setItem(KEY, JSON.stringify({ ...read(), [b.ref]: b }));
    },
    byIdempotencyKey: (k: string): StoredBooking | undefined =>
      Object.values(read()).find((b) => b.idempotency_key === k),
  };
}
