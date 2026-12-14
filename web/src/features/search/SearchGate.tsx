import { useTranslations } from 'next-intl';
import type { SearchQueryErrors, SearchQueryValues } from '@/lib/search-params';
import { SearchForm } from './SearchForm';

type Props = { values: SearchQueryValues; errors: SearchQueryErrors; action: string };

/** Shown instead of results until city, date and group size are valid. No trips, no prices. */
export function SearchGate({ values, errors, action }: Props) {
  const t = useTranslations('search.gate');
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[clamp(26px,3vw,38px)] font-extrabold tracking-[-0.5px] text-white">{t('title')}</h1>
      <SearchForm variant="compact" action={action} defaults={values} errors={errors} />
    </div>
  );
}
