import { useTranslations } from 'next-intl';
import Image from 'next/image';
import type { CityId } from '@/api/types';
import { SiteHeader } from '@/components/SiteHeader';
import { SearchForm } from '@/features/search/SearchForm';
import { TripTypeNav } from './TripTypeNav';

export function Hero({ searchAction, city }: { searchAction: string; city?: CityId }) {
  const t = useTranslations('landing.hero');
  return (
    <section className="relative flex min-h-[720px] flex-col overflow-hidden bg-navy text-white">
      <Image
        src="/images/hero.jpg"
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="object-cover object-[78%_center]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,22,40,0.88)_0%,rgba(6,22,40,0.6)_45%,rgba(6,22,40,0.1)_80%)] rtl:-scale-x-100"
      />
      <SiteHeader variant="hero" />

      <div className="relative mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center gap-[22px] px-4 pt-10 pb-12 md:px-8">
        <p className="text-sm font-semibold tracking-[5px] text-on-dark uppercase">{t('eyebrow')}</p>
        <h1 className="max-w-[760px] text-[clamp(40px,5.4vw,76px)] leading-[1.02] font-extrabold tracking-[-1.5px]">
          {t('title')}
        </h1>
        <p className="max-w-[560px] text-lg leading-[1.55] text-on-dark md:text-xl">{t('subtitle')}</p>
        {/* Keyed by city so a destination link re-selects it after client navigation. */}
        <div className="mt-3">
          <SearchForm key={city ?? 'default'} variant="hero" action={searchAction} defaults={{ city }} />
        </div>
      </div>

      <TripTypeNav />
    </section>
  );
}
