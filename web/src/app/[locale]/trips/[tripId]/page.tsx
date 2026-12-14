import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { api } from '@/api';
import { ApiError } from '@/api/errors';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { TripDetailView } from '@/features/trip/TripDetailView';
import { TripGate } from '@/features/trip/TripGate';
import { getNow } from '@/lib/config';
import { parseSearchQuery } from '@/lib/search-params';

async function loadTrip(id: string, query: { date: string; group_size: number }) {
  try {
    return await api.getTrip(id, query);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
}

export default async function TripPage({ params, searchParams }: PageProps<'/[locale]/trips/[tripId]'>) {
  const { locale, tripId } = await params;
  setRequestLocale(locale);
  const now = getNow();
  const parsed = parseSearchQuery(await searchParams, now, { requireCity: false });

  // Without a valid date and group size the API isn't called and nothing about the trip shows.
  if (!parsed.ok) {
    return (
      <>
        <SiteHeader variant="compact" />
        <main>
          <TripGate tripId={tripId} values={parsed.values} errors={parsed.errors} />
        </main>
        <SiteFooter />
      </>
    );
  }

  const query = { date: parsed.value.date, group_size: parsed.value.group_size };
  const trip = await loadTrip(tripId, query);
  return (
    <>
      <SiteHeader variant="compact" />
      <main>
        <TripDetailView trip={trip} query={query} now={now} />
      </main>
      <SiteFooter />
    </>
  );
}
