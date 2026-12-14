import { setRequestLocale } from 'next-intl/server';
import { SiteFooter } from '@/components/SiteFooter';
import { Destinations } from '@/features/landing/Destinations';
import { Hero } from '@/features/landing/Hero';
import { HowItWorks } from '@/features/landing/HowItWorks';
import { OwnersCta } from '@/features/landing/OwnersCta';
import { PolicyNote } from '@/features/landing/PolicyNote';
import { WhyHookd } from '@/features/landing/WhyHookd';
import { getPathname } from '@/i18n/navigation';
import { CITY_IDS } from '@/lib/search-params';
import type { CityId } from '@/api/types';

export default async function LandingPage({ params, searchParams }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { city } = await searchParams;
  const preselected = CITY_IDS.find((c) => c === city) as CityId | undefined;

  return (
    <>
      <Hero searchAction={getPathname({ href: '/search', locale })} city={preselected} />
      <main>
        <Destinations />
        <WhyHookd />
        <HowItWorks />
        <OwnersCta />
        <PolicyNote />
      </main>
      <SiteFooter />
    </>
  );
}
