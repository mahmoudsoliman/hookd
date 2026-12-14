import { useTranslations } from 'next-intl';
import type { SearchParams, SearchResponse } from '@/api/types';
import { Link } from '@/i18n/navigation';
import { toSearchQuery } from '@/lib/search-params';
import { formatTripDate } from '@/lib/time';
import { TripCard } from './TripCard';

type Props = { query: SearchParams; response: SearchResponse };

export function SearchResults({ query, response }: Props) {
  const t = useTranslations('search.results');
  const tCity = useTranslations('search.cities');
  const city = tCity(query.city);
  const date = formatTripDate(query.date);

  if (response.trips.length === 0) {
    return (
      <div className="flex flex-col items-start gap-5 rounded-[20px] border border-line bg-white p-7">
        {response.nearest_dates.length > 0 ? (
          <>
            <h1 className="text-xl font-bold">{t('noneFree', { date, count: query.group_size })}</h1>
            <p className="text-[15px] text-muted">{t('tryNearest')}</p>
            <ul className="flex flex-wrap gap-3">
              {response.nearest_dates.map((d) => (
                <li key={d}>
                  <Link
                    href={`/search?${toSearchQuery({ city: query.city, date: d, group_size: query.group_size })}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-white px-5 font-semibold text-ink no-underline hover:border-sunset hover:text-sunset-dark"
                  >
                    {formatTripDate(d)}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h1 className="text-xl font-bold">{t('tooLarge', { city, count: query.group_size })}</h1>
            <Link href={{ pathname: '/', hash: 'search' }} className="font-semibold text-link">
              {t('changeSearch')}
            </Link>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[clamp(22px,2.4vw,30px)] font-extrabold tracking-[-0.5px]">
        {t('heading', { count: response.trips.length, city, date, guests: query.group_size })}
      </h1>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-[18px]">
        {response.trips.map((trip) => (
          <TripCard key={trip.id} trip={trip} query={query} />
        ))}
      </div>
    </div>
  );
}
