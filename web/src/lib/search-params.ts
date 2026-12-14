import type { CityId } from '@/api/types';
import { MAX_GROUP_SIZE, MIN_GROUP_SIZE } from './config';
import { addDays, tomorrowInCairo } from './time';

export const CITY_IDS: readonly CityId[] = ['hurghada', 'el-gouna'];

type Field = 'city' | 'date' | 'group_size';
export type FieldError = 'missing' | 'invalid' | 'too_soon';
export type SearchQueryValues = { city?: CityId; date?: string; group_size?: number };
export type SearchQueryErrors = Partial<Record<Field, FieldError>>;
export type ParsedSearchQuery =
  | { ok: true; value: { city?: CityId; date: string; group_size: number } }
  | { ok: false; values: SearchQueryValues; errors: SearchQueryErrors };

type RawQuery = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const isCity = (v: string): v is CityId => (CITY_IDS as readonly string[]).includes(v);
const isCalendarDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && addDays(v, 0) === v;

/**
 * Reads city, date and group size from a (possibly hand-edited) URL. Invalid fields
 * come back as errors; valid ones are kept so the gate form can stay filled in.
 */
export function parseSearchQuery(sp: RawQuery, now: Date, opts: { requireCity?: boolean } = {}): ParsedSearchQuery {
  const requireCity = opts.requireCity ?? true;
  const values: SearchQueryValues = {};
  const errors: SearchQueryErrors = {};

  const city = first(sp.city);
  if (city && isCity(city)) values.city = city;
  else if (requireCity) errors.city = city ? 'invalid' : 'missing';

  const date = first(sp.date);
  if (!date) errors.date = 'missing';
  else if (!isCalendarDate(date)) errors.date = 'invalid';
  else if (date < tomorrowInCairo(now)) errors.date = 'too_soon';
  else values.date = date;

  const group = first(sp.group_size);
  const groupSize = Number(group);
  if (!group) errors.group_size = 'missing';
  else if (!/^\d+$/.test(group) || groupSize < MIN_GROUP_SIZE || groupSize > MAX_GROUP_SIZE) errors.group_size = 'invalid';
  else values.group_size = groupSize;

  if (Object.keys(errors).length > 0) return { ok: false, values, errors };
  return { ok: true, value: { ...values, date: values.date!, group_size: values.group_size! } };
}

/** A query string in key order, skipping undefined values. */
export function toSearchQuery(v: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(v)) {
    if (value !== undefined) params.append(key, String(value));
  }
  return params.toString();
}
