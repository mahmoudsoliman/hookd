import type { Booking, City, CityId, Localized, Photo, TripDetail, TripType } from '../types';

// Static catalog for the mock API. English only until Arabic ships.

export const DEPOSIT_PERCENT = 20;
export const FREE_CANCELLATION_HOURS = 72;
export const REPLY_WINDOW_HOURS = 12;

export const cities: City[] = [
  { id: 'hurghada', name: { en: 'Hurghada' } },
  { id: 'el-gouna', name: { en: 'El Gouna' } },
];

type BoatId = 'sea-breeze' | 'nour' | 'captain-adel' | 'blue-lagoon' | 'gouna-star';

const detailPhotos = {
  fishing: { url: '/images/details/fishing.jpg', alt: { en: 'Fishing rods ready on the stern' } },
  deck: { url: '/images/details/deck.jpg', alt: { en: 'Shaded deck with seating' } },
  sundeck: { url: '/images/details/sundeck.jpg', alt: { en: 'Sundeck with cushions' } },
  safety: { url: '/images/details/safety.jpg', alt: { en: 'Life jackets and safety kit on board' } },
  snorkel: { url: '/images/details/snorkel.jpg', alt: { en: 'Snorkeling over the reef next to the boat' } },
  lunch: { url: '/images/details/lunch.jpg', alt: { en: 'Fresh lunch served on board' } },
} satisfies Record<string, Photo>;

interface Boat {
  id: BoatId;
  name: Localized;
  city: CityId;
  capacity: number;
  length_m: number;
  crew: number;
  verified_on: string | null;
  meeting_point: TripDetail['meeting_point'];
  photos: Photo[];
}

const hurghadaMarina = {
  name: { en: 'Hurghada Marina, main gate' },
  maps_url: 'https://maps.google.com/?q=Hurghada+Marina',
};
const abuTig = {
  name: { en: 'Abu Tig Marina, El Gouna' },
  maps_url: 'https://maps.google.com/?q=Abu+Tig+Marina+El+Gouna',
};

const cover = (id: BoatId, name: string): Photo => ({
  url: `/images/boats/${id}.jpg`,
  alt: { en: `${name} moored at the marina` },
});

const boats: Record<BoatId, Boat> = {
  'sea-breeze': {
    id: 'sea-breeze', name: { en: 'Sea Breeze' }, city: 'hurghada', capacity: 12, length_m: 14, crew: 3,
    verified_on: '2027-02-12', meeting_point: hurghadaMarina,
    photos: [cover('sea-breeze', 'Sea Breeze'), detailPhotos.fishing, detailPhotos.deck, detailPhotos.sundeck, detailPhotos.safety],
  },
  nour: {
    id: 'nour', name: { en: 'Nour' }, city: 'hurghada', capacity: 20, length_m: 18, crew: 4,
    verified_on: null, meeting_point: hurghadaMarina,
    photos: [cover('nour', 'Nour'), detailPhotos.snorkel, detailPhotos.sundeck, detailPhotos.lunch, detailPhotos.safety],
  },
  'captain-adel': {
    id: 'captain-adel', name: { en: 'Captain Adel' }, city: 'hurghada', capacity: 8, length_m: 12, crew: 2,
    verified_on: '2027-01-30', meeting_point: hurghadaMarina,
    photos: [cover('captain-adel', 'Captain Adel'), detailPhotos.deck, detailPhotos.lunch, detailPhotos.sundeck, detailPhotos.safety],
  },
  'blue-lagoon': {
    id: 'blue-lagoon', name: { en: 'Blue Lagoon' }, city: 'el-gouna', capacity: 15, length_m: 16, crew: 3,
    verified_on: '2027-02-20', meeting_point: abuTig,
    photos: [cover('blue-lagoon', 'Blue Lagoon'), detailPhotos.snorkel, detailPhotos.lunch, detailPhotos.deck, detailPhotos.safety],
  },
  'gouna-star': {
    id: 'gouna-star', name: { en: 'Gouna Star' }, city: 'el-gouna', capacity: 6, length_m: 10, crew: 2,
    verified_on: null, meeting_point: abuTig,
    photos: [cover('gouna-star', 'Gouna Star'), detailPhotos.fishing, detailPhotos.deck, detailPhotos.safety, detailPhotos.lunch],
  },
};

const inclusions: Record<TripType, Localized[]> = {
  fishing: [
    { en: 'Fuel' }, { en: 'Captain and crew' }, { en: 'Rods, reels, bait and tackle' },
    { en: 'Cleaning and icing your catch' }, { en: 'Water and soft drinks' },
  ],
  island: [
    { en: 'Fuel' }, { en: 'Captain and crew' }, { en: 'Snorkeling masks and fins' },
    { en: 'Island landing fees' }, { en: 'Lunch on board' }, { en: 'Water and soft drinks' },
  ],
  sunset: [
    { en: 'Fuel' }, { en: 'Captain and crew' }, { en: 'Tea, coffee and snacks' }, { en: 'Water and soft drinks' },
  ],
  private_day: [
    { en: 'Fuel' }, { en: 'Captain and crew' }, { en: 'Snorkeling masks and fins' },
    { en: 'Lunch on board' }, { en: 'Water and soft drinks' },
  ],
};

const rules: TripDetail['rules'] = {
  children: { en: 'Children welcome; life jackets in child sizes on board' },
  music: { en: 'Your own music on the boat speaker is fine' },
  alcohol: { en: 'Not allowed on board' },
  smoking: { en: 'Only on the back deck' },
};

interface TripFixture {
  id: string;
  boat: BoatId;
  trip_type: TripType;
  duration_hours: number;
  price_egp: number;
  departure_times: string[];
}

const tripFixtures: TripFixture[] = [
  { id: 'sea-breeze-fishing', boat: 'sea-breeze', trip_type: 'fishing', duration_hours: 6, price_egp: 12_000, departure_times: ['06:00', '13:00'] },
  { id: 'sea-breeze-sunset', boat: 'sea-breeze', trip_type: 'sunset', duration_hours: 3, price_egp: 7_500, departure_times: ['16:00'] },
  { id: 'nour-giftun', boat: 'nour', trip_type: 'island', duration_hours: 8, price_egp: 18_000, departure_times: ['09:00'] },
  { id: 'captain-adel-private', boat: 'captain-adel', trip_type: 'private_day', duration_hours: 5, price_egp: 9_000, departure_times: ['10:00'] },
  { id: 'blue-lagoon-snorkel', boat: 'blue-lagoon', trip_type: 'island', duration_hours: 6, price_egp: 14_000, departure_times: ['09:30'] },
  { id: 'gouna-star-fishing', boat: 'gouna-star', trip_type: 'fishing', duration_hours: 4, price_egp: 8_000, departure_times: ['06:30'] },
];

/** A trip as stored: everything in TripDetail except the per-request fields. */
export type CatalogTrip = Omit<TripDetail, 'availability' | 'deposit' | 'balance_due'>;

export const trips: CatalogTrip[] = tripFixtures.map((f) => {
  const boat = boats[f.boat];
  return {
    id: f.id,
    boat_name: boat.name,
    trip_type: f.trip_type,
    city: boat.city,
    capacity: boat.capacity,
    duration_hours: f.duration_hours,
    price: { amount_minor: f.price_egp * 100, currency: 'EGP' },
    verified: boat.verified_on !== null,
    cover_photo: boat.photos[0],
    photos: boat.photos,
    boat: { length_m: boat.length_m, crew: boat.crew },
    departure_times: f.departure_times,
    meeting_point: boat.meeting_point,
    inclusions: inclusions[f.trip_type],
    rules,
    verification: boat.verified_on ? { verified_on: boat.verified_on } : null,
    cancellation_policy: { free_until_hours: FREE_CANCELLATION_HOURS },
  };
});

/** Which boat runs each trip. */
export const tripBoat = new Map<string, BoatId>(tripFixtures.map((f) => [f.id, f.boat]));

const hurghadaBoats: BoatId[] = ['sea-breeze', 'nour', 'captain-adel'];

/**
 * Confirmed bookings, simplified: each blocks its boat for the whole date
 * (the real API checks overlapping time windows).
 */
export const confirmedBlocks: { boat: BoatId; date: string }[] = [
  ...hurghadaBoats.flatMap((boat) => [
    { boat, date: '2027-03-03' },
    { boat, date: '2027-03-20' },
  ]),
  { boat: 'blue-lagoon', date: '2027-03-14' },
];

export const DEMO_TOKEN = 'demo-token';

export interface SeedBooking {
  ref: string;
  status: Booking['status'];
  trip_id: string;
  date: string;
  departure_time: string;
  group_size: number;
  captain: Booking['captain'];
}

/** Always returned by getBooking with DEMO_TOKEN, one per status the pages show. */
export const seedBookings: SeedBooking[] = [
  { ref: 'HK-DEMO1', status: 'requested', trip_id: 'sea-breeze-fishing', date: '2027-03-20', departure_time: '06:00', group_size: 6, captain: null },
  {
    ref: 'HK-DEMO2', status: 'confirmed', trip_id: 'nour-giftun', date: '2027-03-27', departure_time: '09:00', group_size: 10,
    captain: { name: 'Captain Hassan', phone: '+20 100 123 4567' },
  },
  { ref: 'HK-DEMO3', status: 'declined', trip_id: 'captain-adel-private', date: '2027-03-12', departure_time: '10:00', group_size: 4, captain: null },
];

export const seedGuest: Booking['guest'] = { name: 'Mona Adel', mobile: '01012345678', email: 'mona@example.com' };
