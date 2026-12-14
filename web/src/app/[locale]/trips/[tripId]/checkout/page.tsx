import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { api } from '@/api';
import { ApiError } from '@/api/errors';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { BookingSummary } from '@/features/checkout/BookingSummary';
import { CheckoutForm } from '@/features/checkout/CheckoutForm';
import { redirect } from '@/i18n/navigation';
import { getNow } from '@/lib/config';
import { parseSearchQuery, toSearchQuery } from '@/lib/search-params';
import { addHours, isBookable } from '@/lib/time';

export default async function CheckoutPage({ params, searchParams }: PageProps<'/[locale]/trips/[tripId]/checkout'>) {
  const { locale, tripId } = await params;
  setRequestLocale(locale);
  const now = getNow();
  const sp = await searchParams;
  const parsed = parseSearchQuery(sp, now, { requireCity: false });

  // Invalid date or group size: back to the trip page, whose gate keeps what was valid.
  if (!parsed.ok) {
    const { date, group_size } = parsed.values;
    const qs = toSearchQuery({ date, group_size });
    return redirect({ href: `/trips/${tripId}${qs ? `?${qs}` : ''}`, locale });
  }
  const { date, group_size } = parsed.value;

  let trip;
  try {
    trip = await api.getTrip(tripId, { date, group_size });
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  // A departure that doesn't exist, is under 24h away, or a slot that isn't free: pick again on the trip page.
  const departure = Array.isArray(sp.departure) ? sp.departure[0] : sp.departure;
  if (
    !departure ||
    !trip.departure_times.includes(departure) ||
    !isBookable(date, departure, now) ||
    trip.availability !== 'available'
  ) {
    return redirect({ href: `/trips/${tripId}?${toSearchQuery({ date, group_size })}`, locale });
  }

  const t = await getTranslations('checkout');
  return (
    <>
      <SiteHeader variant="compact" />
      <main className="px-4 pt-8 pb-16 md:px-8">
        <div className="mx-auto flex max-w-[1296px] flex-col gap-6">
          <h1 className="text-[clamp(28px,3vw,40px)] font-extrabold tracking-[-0.5px]">{t('title')}</h1>
          <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
            <CheckoutForm trip={trip} query={{ date, group_size, departure }} />
            <BookingSummary
              trip={trip}
              date={date}
              departure={departure}
              end_time={addHours(departure, trip.duration_hours)}
              group_size={group_size}
              deposit={trip.deposit}
              balance_due={trip.balance_due}
            />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
