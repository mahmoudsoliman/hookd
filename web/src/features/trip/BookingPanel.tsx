'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { TripDetail } from '@/api/types';
import { buttonClasses } from '@/components/Button';
import { Link } from '@/i18n/navigation';
import { formatMoney } from '@/lib/money';
import { toSearchQuery } from '@/lib/search-params';
import { addHours, formatTime, formatTripDate, isBookable } from '@/lib/time';

type Props = { trip: TripDetail; query: { date: string; group_size: number }; now: Date };

/**
 * Price, date, group, departure time and the "Request to book" step. Sticky beside the
 * details on desktop; on phones a fixed bottom bar jumps to it.
 */
export function BookingPanel({ trip, query, now }: Props) {
  const t = useTranslations('trip.panel');
  const bookable = trip.departure_times.filter((time) => isBookable(query.date, time, now));
  const [departure, setDeparture] = useState(bookable[0]);
  const resultsHref = `/search?${toSearchQuery({ city: trip.city, date: query.date, group_size: query.group_size })}`;
  const date = formatTripDate(query.date);

  return (
    <>
      <section
        id="book"
        aria-label={t('label')}
        className="flex scroll-mt-6 flex-col gap-5 rounded-[20px] border border-line bg-white p-6 md:sticky md:top-6"
      >
        <div className="flex flex-col gap-2">
          <p className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold">{formatMoney(trip.price)}</span>
            <span className="text-[15px] text-muted">{t('allIn')}</span>
          </p>
          <p className="text-[15px] leading-relaxed text-muted">{t('allInStatement')}</p>
        </div>

        <dl className="flex flex-col divide-y divide-line rounded-2xl border border-line">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <dt className="text-sm text-muted">{t('date')}</dt>
              <dd className="font-semibold">{date}</dd>
            </div>
            <Link href={`/trips/${trip.id}?${toSearchQuery({ group_size: query.group_size })}`} className="text-[15px] font-semibold text-link">
              {t('change')}
            </Link>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div>
              <dt className="text-sm text-muted">{t('group')}</dt>
              <dd className="font-semibold">{t('guests', { count: query.group_size })}</dd>
            </div>
            <Link href={`/trips/${trip.id}?${toSearchQuery({ date: query.date })}`} className="text-[15px] font-semibold text-link">
              {t('change')}
            </Link>
          </div>
        </dl>

        {trip.availability === 'available' ? (
          <>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-semibold">{t('departure')}</legend>
              {trip.departure_times.map((time) => {
                const disabled = !bookable.includes(time);
                return (
                  <label
                    key={time}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                      disabled
                        ? 'cursor-not-allowed border-line text-muted'
                        : 'cursor-pointer border-line-strong has-[:checked]:border-sunset has-[:checked]:bg-peach'
                    }`}
                  >
                    <input
                      type="radio"
                      name="departure"
                      value={time}
                      disabled={disabled}
                      checked={departure === time}
                      onChange={() => setDeparture(time)}
                      className="accent-sunset"
                    />
                    <span className="flex flex-col">
                      <span className="font-semibold">
                        {formatTime(time)} – {formatTime(addHours(time, trip.duration_hours))}
                      </span>
                      {disabled && <span className="text-sm">{t('tooSoon')}</span>}
                    </span>
                  </label>
                );
              })}
            </fieldset>

            <div className="flex flex-col gap-1.5 text-[15px]">
              <dl className="flex justify-between gap-3">
                <dt>{t('deposit')}</dt>
                <dd className="font-semibold">{formatMoney(trip.deposit)}</dd>
              </dl>
              <p className="text-muted">{t('balance', { amount: formatMoney(trip.balance_due) })}</p>
            </div>

            {departure ? (
              <Link
                href={`/trips/${trip.id}/checkout?${toSearchQuery({ date: query.date, group_size: query.group_size, departure })}`}
                className={`${buttonClasses({ variant: 'primary', size: 'lg' })} w-full`}
              >
                {t('cta')}
              </Link>
            ) : (
              <button type="button" disabled className={`${buttonClasses({ variant: 'primary', size: 'lg' })} w-full`}>
                {t('cta')}
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-3 rounded-2xl bg-peach p-4">
            <p className="font-semibold">
              {trip.availability === 'booked' ? t('booked', { date }) : t('tooLarge', { count: trip.capacity })}
            </p>
            <Link href={resultsHref} className="font-semibold text-link">
              {t('otherBoats')}
            </Link>
          </div>
        )}
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] md:hidden">
        <p className="flex items-baseline gap-1.5">
          <span className="text-lg font-extrabold">{formatMoney(trip.price)}</span>
          <span className="text-sm text-muted">{t('allIn')}</span>
        </p>
        <a href="#book" className={buttonClasses({ variant: 'primary' })}>
          {t('jump')}
        </a>
      </div>
    </>
  );
}
