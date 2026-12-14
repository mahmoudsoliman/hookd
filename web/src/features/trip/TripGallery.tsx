'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { Photo as PhotoData } from '@/api/types';
import { Photo } from '@/components/Photo';

// The cover and the next two photos load first; the rest load when shown or swiped to.
const FIRST = 3;

/**
 * Phones: a swipeable strip of every photo. Desktop: a large cover and two smaller
 * photos, with "Show all" revealing the rest.
 */
export function TripGallery({ photos }: { photos: PhotoData[] }) {
  const t = useTranslations('trip.gallery');
  const [showAll, setShowAll] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <ul
        aria-label={t('label')}
        className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:px-0"
      >
        {photos.map((photo, i) => (
          <li
            key={`${photo.url}-${i}`}
            className={`w-[85%] shrink-0 snap-center md:w-auto ${
              i === 0 ? 'md:col-span-2 md:row-span-2' : ''
            } ${i >= FIRST && !showAll ? 'md:hidden' : ''}`}
          >
            <Photo
              photo={photo}
              sizes={i === 0 ? '(min-width: 768px) 860px, 85vw' : '(min-width: 768px) 430px, 85vw'}
              priority={i === 0}
              loading={i < FIRST ? 'eager' : 'lazy'}
              className={`aspect-[16/10] rounded-[20px] ${i === 0 ? 'md:h-full md:aspect-auto' : ''}`}
            />
          </li>
        ))}
      </ul>
      {photos.length > FIRST && !showAll && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="hidden self-end rounded-full border border-line-strong bg-white px-5 py-2.5 text-[15px] font-semibold text-ink hover:bg-field-focus md:inline-flex"
        >
          {t('showAll', { count: photos.length })}
        </button>
      )}
    </div>
  );
}
