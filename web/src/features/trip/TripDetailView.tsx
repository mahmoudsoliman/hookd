import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { TripDetail } from '@/api/types';
import { ArrowIcon, CheckIcon, ClockIcon, PinIcon } from '@/components/icons';
import { Link } from '@/i18n/navigation';
import { toSearchQuery } from '@/lib/search-params';
import { addHours, formatTime } from '@/lib/time';
import { BookingPanel } from './BookingPanel';
import { TripGallery } from './TripGallery';
import { VerificationStatus } from './VerificationStatus';

type Props = { trip: TripDetail; query: { date: string; group_size: number }; now: Date };

const ruleKeys = ['children', 'music', 'alcohol', 'smoking'] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-t border-line pt-8">
      <h2 className="text-[22px] font-bold">{title}</h2>
      {children}
    </section>
  );
}

export function TripDetailView({ trip, query, now }: Props) {
  const t = useTranslations('trip');
  const tType = useTranslations('tripType');
  const tCity = useTranslations('search.cities');
  const tPolicy = useTranslations('policy');

  const facts = [
    { label: t('facts.length'), value: t('facts.lengthValue', { meters: trip.boat.length_m }) },
    { label: t('facts.capacity'), value: t('facts.capacityValue', { count: trip.capacity }) },
    { label: t('facts.crew'), value: t('facts.crewValue', { count: trip.boat.crew }) },
    { label: t('facts.duration'), value: t('facts.durationValue', { count: trip.duration_hours }) },
  ];

  return (
    <div className="mx-auto flex max-w-[1296px] flex-col gap-6 px-4 pt-6 pb-28 md:px-8 md:pb-16">
      <Link
        href={`/search?${toSearchQuery({ city: trip.city, date: query.date, group_size: query.group_size })}`}
        className="inline-flex items-center gap-2 self-start text-[15px] font-semibold text-link"
      >
        <ArrowIcon size={18} className="rotate-180" />
        {t('back', { city: tCity(trip.city) })}
      </Link>

      <TripGallery photos={trip.photos} />

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="flex min-w-0 flex-col gap-8">
          <header className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="text-[clamp(30px,3.4vw,44px)] font-extrabold tracking-[-0.5px]">{trip.boat_name.en}</h1>
              <p className="text-[17px] text-muted">
                {tType(trip.trip_type)} · {tCity(trip.city)}
              </p>
            </div>
            <VerificationStatus verification={trip.verification} />
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {facts.map(({ label, value }) => (
                <div key={label} className="rounded-2xl border border-line bg-white px-4 py-3">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </header>

          <Section title={t('departures')}>
            <ul className="flex flex-wrap gap-3">
              {trip.departure_times.map((time) => (
                <li key={time} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold ring-1 ring-line">
                  <ClockIcon size={18} />
                  {formatTime(time)} – {formatTime(addHours(time, trip.duration_hours))}
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t('meetingPoint')}>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="inline-flex items-center gap-2 font-semibold">
                <PinIcon size={20} />
                {trip.meeting_point.name.en}
              </span>
              <a href={trip.meeting_point.maps_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-link">
                {t('openMaps')}
              </a>
            </p>
          </Section>

          <Section title={t('included')}>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {trip.inclusions.map((item) => (
                <li key={item.en} className="flex items-center gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mint text-mint-ink">
                    <CheckIcon size={16} />
                  </span>
                  {item.en}
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t('rules')}>
            <dl className="grid gap-3 sm:grid-cols-2">
              {ruleKeys.map((key) => (
                <div key={key} className="flex flex-col gap-0.5">
                  <dt className="text-sm text-muted">{t(`rule.${key}`)}</dt>
                  <dd>{trip.rules[key].en}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section title={tPolicy('title')}>
            <p className="max-w-[680px] text-[15px] leading-relaxed text-muted">{tPolicy('text')}</p>
          </Section>
        </div>

        <aside className="min-w-0">
          <BookingPanel trip={trip} query={query} now={now} />
        </aside>
      </div>
    </div>
  );
}
