import { useTranslations } from 'next-intl';
import type { TripSummary } from '@/api/types';
import { ClockIcon, UsersIcon } from '@/components/icons';
import { Photo } from '@/components/Photo';
import { VerifiedBadge } from '@/components/VerifiedBadge';
import { Link } from '@/i18n/navigation';
import { formatMoney } from '@/lib/money';
import { toSearchQuery } from '@/lib/search-params';

type Props = { trip: TripSummary; query: { date: string; group_size: number } };

export function TripCard({ trip, query }: Props) {
  const t = useTranslations('search.card');
  const tType = useTranslations('tripType');
  return (
    <Link
      data-testid="trip-card"
      href={`/trips/${trip.id}?${toSearchQuery({ date: query.date, group_size: query.group_size })}`}
      className="group flex flex-col overflow-hidden rounded-[20px] border border-line bg-white text-ink no-underline transition-shadow hover:shadow-lg"
    >
      <Photo photo={trip.cover_photo} sizes="(min-width: 768px) 480px, 100vw" loading="lazy" className="aspect-[16/10]" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-peach px-3 py-1 text-sm font-semibold text-sunset-dark">
            {tType(trip.trip_type)}
          </span>
          <VerifiedBadge verifiedOn={trip.verified} variant="chip" />
        </div>
        <h3 className="text-xl font-bold">{trip.boat_name.en}</h3>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <UsersIcon size={18} />
            <span>{t('capacity', { count: trip.capacity })}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon size={18} />
            <span>{t('duration', { count: trip.duration_hours })}</span>
          </span>
        </div>
        <p className="mt-auto flex items-baseline gap-2 border-t border-line pt-3">
          <span className="text-xl font-extrabold">{formatMoney(trip.price)}</span>
          <span className="text-sm text-muted">{t('allIn')}</span>
        </p>
      </div>
    </Link>
  );
}
