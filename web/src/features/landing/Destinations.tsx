import { useTranslations } from 'next-intl';
import type { CityId } from '@/api/types';
import { ArrowIcon, PinIcon } from '@/components/icons';
import { Photo } from '@/components/Photo';
import { Link } from '@/i18n/navigation';

// Giftun Island and Orange Bay are day trips from Hurghada.
const destinations: { key: string; image: string; city: CityId }[] = [
  { key: 'hurghada', image: 'hurghada', city: 'hurghada' },
  { key: 'elGouna', image: 'el-gouna', city: 'el-gouna' },
  { key: 'giftun', image: 'giftun', city: 'hurghada' },
  { key: 'orangeBay', image: 'orange-bay', city: 'hurghada' },
];

export function Destinations() {
  const t = useTranslations('landing.destinations');
  return (
    <section className="px-4 pt-16 pb-20 md:px-8">
      <div className="mx-auto flex max-w-[1296px] flex-col gap-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[clamp(28px,3vw,40px)] font-extrabold tracking-[-0.5px]">{t('title')}</h2>
          <a href="#search" className="inline-flex min-h-11 items-center gap-2.5 text-[17px] font-medium text-ink no-underline">
            {t('viewAll')}
            <ArrowIcon size={22} />
          </a>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[18px]">
          {destinations.map(({ key, image, city }) => (
            <Link
              key={key}
              href={{ pathname: '/', query: { city }, hash: 'search' }}
              className="group relative block aspect-video overflow-hidden rounded-[20px] no-underline"
            >
              <div className="absolute inset-0">
                <Photo
                  photo={{ url: `/images/destinations/${image}.jpg`, alt: { en: '' } }}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  loading="lazy"
                  className="h-full"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-[rgba(6,22,40,0.62)] px-[18px] py-3.5 text-white">
                <span className="inline-flex items-center gap-2 text-[19px] font-bold">
                  <PinIcon size={20} />
                  {t(key)}
                </span>
                <span className="flex size-[34px] items-center justify-center rounded-full bg-white/20 group-hover:bg-sunset">
                  <ArrowIcon size={18} strokeWidth={2.2} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
