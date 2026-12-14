import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { BookingStatusLoader } from '@/features/confirmation/BookingStatusLoader';

// A booking page is private to whoever holds the link.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function BookingPage({ params, searchParams }: PageProps<'/[locale]/bookings/[ref]'>) {
  const { locale, ref } = await params;
  setRequestLocale(locale);
  const { token } = await searchParams;

  return (
    <>
      <SiteHeader variant="compact" />
      <main className="px-4 pt-10 pb-16 md:px-8">
        <BookingStatusLoader bookingRef={ref} token={(Array.isArray(token) ? token[0] : token) ?? ''} />
      </main>
      <SiteFooter />
    </>
  );
}
