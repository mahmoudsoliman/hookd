import { useLocale, useTranslations } from 'next-intl';
import { SearchForm } from '@/features/search/SearchForm';
import { getPathname } from '@/i18n/navigation';
import type { SearchQueryErrors, SearchQueryValues } from '@/lib/search-params';

type Props = { tripId: string; values: SearchQueryValues; errors: SearchQueryErrors };

/** Asks for date and group size before a trip page shows anything. No trip data here. */
export function TripGate({ tripId, values, errors }: Props) {
  const t = useTranslations('trip.gate');
  const locale = useLocale();
  return (
    <div className="bg-navy px-4 pt-6 pb-12 md:px-8">
      <div className="mx-auto flex max-w-[1296px] flex-col gap-6">
        <h1 className="text-[clamp(26px,3vw,38px)] font-extrabold tracking-[-0.5px] text-white">{t('title')}</h1>
        <SearchForm
          variant="compact"
          action={getPathname({ href: `/trips/${tripId}`, locale })}
          defaults={values}
          errors={errors}
          showCity={false}
          submitLabel={t('submit')}
        />
      </div>
    </div>
  );
}
