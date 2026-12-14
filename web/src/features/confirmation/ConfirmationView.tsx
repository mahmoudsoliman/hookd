import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { Booking } from '@/api/types';
import { BoatIcon, CheckIcon, ClockIcon } from '@/components/icons';
import { BookingSummary } from '@/features/checkout/BookingSummary';
import { Link } from '@/i18n/navigation';
import { formatMoney } from '@/lib/money';
import { toSearchQuery } from '@/lib/search-params';

/** "01012345678" → "010 1234 5678" */
const displayMobile = (m: string) => `${m.slice(0, 3)} ${m.slice(3, 7)} ${m.slice(7)}`;

function StatusHeader({ icon, tile, title, children }: { icon: ReactNode; tile: string; title: string; children?: ReactNode }) {
  return (
    <header className="flex gap-4">
      <div className={`flex size-[52px] shrink-0 items-center justify-center rounded-2xl ${tile}`}>{icon}</div>
      <div className="flex flex-col gap-2">
        <h1 className="text-[clamp(24px,2.8vw,34px)] leading-tight font-extrabold tracking-[-0.5px]">{title}</h1>
        {children}
      </div>
    </header>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-t border-line py-4 first:border-t-0 first:pt-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function ConfirmationView({ booking }: { booking: Booking }) {
  const t = useTranslations('confirmation');
  const tPolicy = useTranslations('policy');
  const { status } = booking;
  const confirmed = status === 'confirmed';

  return (
    <div className="mx-auto flex max-w-[1296px] flex-col gap-8">
      {status === 'requested' && (
        <StatusHeader icon={<ClockIcon size={26} />} tile="bg-peach text-sunset-dark" title={t('requested.title', { hours: booking.reply_window_hours })}>
          <p className="max-w-[640px] text-[17px] leading-relaxed text-muted [overflow-wrap:anywhere]">
            {t('requested.body', { mobile: displayMobile(booking.guest.mobile), email: booking.guest.email })}
          </p>
        </StatusHeader>
      )}
      {confirmed && <StatusHeader icon={<CheckIcon size={26} />} tile="bg-mint text-mint-ink" title={t('confirmed.title')} />}
      {(status === 'declined' || status === 'expired') && (
        <StatusHeader icon={<BoatIcon size={26} strokeWidth={1.8} />} tile="bg-sky text-link" title={t('declined.title')}>
          <p className="text-[17px] text-muted">{t('declined.body')}</p>
          <Link
            href={`/search?${toSearchQuery({ city: booking.trip.city, date: booking.date, group_size: booking.group_size })}`}
            className="self-start font-semibold text-link"
          >
            {t('declined.otherBoats')}
          </Link>
        </StatusHeader>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-1 rounded-[20px] border border-line bg-white p-6">
            <span className="text-sm text-muted">{t('reference')}</span>
            <span className="text-[clamp(28px,3vw,36px)] font-extrabold tracking-wider">{booking.ref}</span>
          </div>

          {confirmed && (
            <dl className="flex flex-col rounded-[20px] border border-line bg-white p-6">
              {booking.captain && (
                <Detail label={t('captain')}>
                  <span className="flex flex-wrap gap-x-4 gap-y-1">
                    <span className="font-semibold">{booking.captain.name}</span>
                    <a href={`tel:${booking.captain.phone.replace(/\s/g, '')}`} className="font-semibold text-link">
                      {booking.captain.phone}
                    </a>
                  </span>
                </Detail>
              )}
              <Detail label={t('meetingPoint')}>
                <span className="flex flex-wrap gap-x-4 gap-y-1">
                  <span className="font-semibold">{booking.trip.meeting_point.name.en}</span>
                  <a href={booking.trip.meeting_point.maps_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-link">
                    {t('openMaps')}
                  </a>
                </span>
              </Detail>
              <Detail label={t('included')}>
                <ul className="flex flex-col gap-1">
                  {booking.trip.inclusions.map((item) => (
                    <li key={item.en} className="flex items-center gap-2">
                      <CheckIcon size={16} className="text-mint-ink" />
                      {item.en}
                    </li>
                  ))}
                </ul>
              </Detail>
              <Detail label={t('payment')}>
                <p>{t('depositPaid', { amount: formatMoney(booking.deposit) })}</p>
                <p className="font-bold">{t('balanceDue', { amount: formatMoney(booking.balance_due) })}</p>
              </Detail>
              <Detail label={tPolicy('title')}>
                <p className="text-[15px] leading-relaxed text-muted">{tPolicy('text')}</p>
              </Detail>
            </dl>
          )}
        </div>

        <BookingSummary
          trip={booking.trip}
          date={booking.date}
          departure={booking.departure_time}
          end_time={booking.end_time}
          group_size={booking.group_size}
          deposit={booking.deposit}
          balance_due={booking.balance_due}
          showPayment={!confirmed}
        />
      </div>
    </div>
  );
}
