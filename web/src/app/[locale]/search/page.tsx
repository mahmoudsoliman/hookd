import { setRequestLocale } from 'next-intl/server';
import { api } from '@/api';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { SearchForm } from '@/features/search/SearchForm';
import { SearchGate } from '@/features/search/SearchGate';
import { SearchResults } from '@/features/search/SearchResults';
import { getPathname } from '@/i18n/navigation';
import { getNow } from '@/lib/config';
import { parseSearchQuery } from '@/lib/search-params';

export default async function SearchPage({ params, searchParams }: PageProps<'/[locale]/search'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const parsed = parseSearchQuery(await searchParams, getNow());
  const action = getPathname({ href: '/search', locale });

  // No price and no trip without a valid city, date and group size: the API isn't called.
  const query = parsed.ok ? { ...parsed.value, city: parsed.value.city! } : null;
  const response = query ? await api.search(query) : null;

  return (
    <>
      <SiteHeader variant="compact" />
      <div className="bg-navy px-4 pt-4 pb-8 md:px-8">
        <div className="mx-auto max-w-[1296px]">
          {query ? (
            <SearchForm variant="compact" action={action} defaults={query} />
          ) : (
            !parsed.ok && <SearchGate values={parsed.values} errors={parsed.errors} action={action} />
          )}
        </div>
      </div>
      <main className="px-4 py-10 md:px-8 md:py-14">
        <div className="mx-auto max-w-[1296px]">
          {query && response && <SearchResults query={query} response={response} />}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
