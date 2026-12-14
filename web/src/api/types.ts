// Shapes of the REST API in the tech design (§10). The mock returns these today;
// a real HTTP client will return the same shapes later.

import type { Locale } from '@/i18n/routing';

/** The API carries both languages; `ar` is filled when Arabic ships. */
export type Localized = { en: string; ar?: string };
export type Money = { amount_minor: number; currency: 'EGP' };
export type CityId = 'hurghada' | 'el-gouna';
export type TripType = 'fishing' | 'island' | 'sunset' | 'private_day';

export interface City {
  id: CityId;
  name: Localized;
}

export interface Photo {
  url: string;
  alt: Localized;
}

export interface TripSummary {
  id: string;
  boat_name: Localized;
  trip_type: TripType;
  city: CityId;
  capacity: number;
  duration_hours: number;
  price: Money;
  verified: boolean;
  cover_photo: Photo;
}

export interface SearchParams {
  city: CityId;
  date: string;
  group_size: number;
}

export interface SearchResponse {
  trips: TripSummary[];
  nearest_dates: string[];
}

export type Availability = 'available' | 'booked' | 'group_too_large';

export interface TripDetail extends TripSummary {
  photos: Photo[];
  boat: { length_m: number; crew: number };
  departure_times: string[];
  meeting_point: { name: Localized; maps_url: string };
  inclusions: Localized[];
  rules: { children: Localized; music: Localized; alcohol: Localized; smoking: Localized };
  verification: { verified_on: string } | null;
  availability: Availability;
  deposit: Money;
  balance_due: Money;
  cancellation_policy: { free_until_hours: number };
}

export interface CreateBookingRequest {
  trip_id: string;
  date: string;
  departure_time: string;
  group_size: number;
  name: string;
  mobile: string;
  email: string;
  language: Locale;
  accepted_policy: boolean;
}

/**
 * `checkout_url` will be the payment provider's page. Until payments ship it is
 * the confirmation page: `/${language}/bookings/${ref}?token=${guest_token}`.
 */
export interface CreateBookingResponse {
  ref: string;
  guest_token: string;
  checkout_url: string;
}

/** 'pending_payment' is added with payments. */
export type BookingStatus = 'requested' | 'confirmed' | 'declined' | 'expired';

export interface Booking {
  ref: string;
  status: BookingStatus;
  language: Locale;
  trip: Pick<
    TripDetail,
    'id' | 'boat_name' | 'trip_type' | 'city' | 'duration_hours' | 'price' | 'cover_photo' | 'meeting_point' | 'inclusions' | 'verified'
  >;
  date: string;
  departure_time: string;
  end_time: string;
  group_size: number;
  guest: { name: string; mobile: string; email: string };
  deposit: Money;
  balance_due: Money;
  reply_window_hours: number;
  /** Only once the owner has confirmed. */
  captain: { name: string; phone: string } | null;
  cancellation_policy: { free_until_hours: number };
}

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

export interface HookdApi {
  getCities(): Promise<City[]>;
  search(p: SearchParams): Promise<SearchResponse>;
  getTrip(id: string, p: { date?: string; group_size?: number }): Promise<TripDetail>;
  createBooking(req: CreateBookingRequest, opts: { idempotencyKey: string }): Promise<CreateBookingResponse>;
  getBooking(ref: string, token: string): Promise<Booking>;
}
