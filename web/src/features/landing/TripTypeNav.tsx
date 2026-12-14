import { useTranslations } from 'next-intl';
import { BoatIcon, FishIcon, IslandIcon, SunsetIcon } from '@/components/icons';

const items = [
  { key: 'fishing', Icon: FishIcon },
  { key: 'island', Icon: IslandIcon },
  { key: 'sunset', Icon: SunsetIcon },
  { key: 'private_day', Icon: BoatIcon },
] as const;

/** Entry points into the search form. Filtering by trip type is P1. */
export function TripTypeNav() {
  const t = useTranslations('landing.tripTypes');
  return (
    <nav
      aria-label={t('label')}
      className="relative mx-auto grid w-full max-w-[1360px] grid-cols-2 px-4 pb-9 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] md:px-8"
    >
      {items.map(({ key, Icon }) => (
        <a
          key={key}
          href="#search"
          className="flex flex-col items-center gap-3 rounded-[14px] px-3 py-[18px] text-center text-base font-medium text-white no-underline hover:bg-white/10 md:border-s md:border-white/30 md:text-[19px] md:first:border-s-0"
        >
          <Icon size={46} />
          {t(key)}
        </a>
      ))}
    </nav>
  );
}
