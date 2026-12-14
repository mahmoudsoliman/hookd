import { useTranslations } from 'next-intl';
import type { Booking, Money } from '@/api/types';
import { CalendarIcon, ClockIcon, UsersIcon } from '@/components/icons';
import { Photo } from '@/components/Photo';
import { formatMoney } from '@/lib/money';
import { formatTime, formatTripDate } from '@/lib/time';

type Props = {
  trip: Booking['trip'];
  date: string;
  departure: string;
  end_time: string;
  group_size: number;
  deposit: Money;
  balance_due: Money;
  /** Off when the page lists the deposit and balance itself. */
  showPayment?: boolean;
};

/** The trip being booked: shared by checkout and the booking status page. */
export function BookingSummary({ trip, date, departure, end_time, group_size, deposit, balance_due, showPayment = true }: Props) {
  const t = useTranslations('summary');
  const tType = useTranslations('tripType');
  return (
    <section aria-label={t('label')} className="overflow-hidden rounded-[20px] border border-line bg-white">
      <Photo photo={trip.cover_photo} sizes="(min-width: 1024px) 380px, 100vw" className="aspect-[16/9]" />
      <div className="flex flex-col gap-4 p-5">
        <div>
          <h2 className="text-xl font-bold">{trip.boat_name.en}</h2>
          <p className="text-[15px] text-muted">{tType(trip.trip_type)}</p>
        </div>
        <ul className="flex flex-col gap-2 text-[15px]">
          <li className="flex items-center gap-2.5">
            <CalendarIcon size={18} />
            {formatTripDate(date)}
          </li>
          <li className="flex items-center gap-2.5">
            <ClockIcon size={18} />
            {formatTime(departure)} – {formatTime(end_time)}
          </li>
          <li className="flex items-center gap-2.5">
            <UsersIcon size={18} />
            {t('guests', { count: group_size })}
          </li>
        </ul>
        <div className="flex flex-col gap-1.5 border-t border-line pt-4 text-[15px]">
          <p className="flex items-baseline justify-between gap-3">
            <span className="text-lg font-extrabold">{formatMoney(trip.price)}</span>
            <span className="text-muted">{t('allIn')}</span>
          </p>
          {showPayment && (
            <dl className="flex flex-col gap-1.5">
              <div className="flex justify-between gap-3">
                <dt>{t('deposit')}</dt>
                <dd className="font-semibold">{formatMoney(deposit)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-muted">
                <dt>{t('balance')}</dt>
                <dd>{formatMoney(balance_due)}</dd>
              </div>
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
