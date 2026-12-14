'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { api as defaultApi } from '@/api';
import { ApiError } from '@/api/errors';
import type { Booking, HookdApi } from '@/api/types';
import { buttonClasses } from '@/components/Button';
import { Link } from '@/i18n/navigation';
import { ConfirmationView } from './ConfirmationView';

type Props = { bookingRef: string; token: string; api?: HookdApi };
type State = { kind: 'loading' } | { kind: 'found'; booking: Booking } | { kind: 'not_found' } | { kind: 'error' };

/**
 * Loads the booking in the browser: mock bookings live in sessionStorage, and the
 * guest token never needs to reach a server log.
 */
export function BookingStatusLoader({ bookingRef, token, api = defaultApi }: Props) {
  const [state, setState] = useState<State>(token ? { kind: 'loading' } : { kind: 'not_found' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    api.getBooking(bookingRef, token).then(
      (booking) => !cancelled && setState({ kind: 'found', booking }),
      (e) => {
        if (cancelled) return;
        const missing = e instanceof ApiError && (e.status === 403 || e.status === 404);
        setState({ kind: missing ? 'not_found' : 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [api, bookingRef, token, attempt]);

  if (state.kind === 'found') return <ConfirmationView booking={state.booking} />;
  if (state.kind === 'not_found') return <NotFound />;
  if (state.kind === 'error') {
    return (
      <LoadError
        onRetry={() => {
          setState({ kind: 'loading' });
          setAttempt((n) => n + 1);
        }}
      />
    );
  }
  return <Skeleton />;
}

function NotFound() {
  const t = useTranslations('confirmation.notFound');
  return (
    <div className="mx-auto flex max-w-[640px] flex-col items-start gap-4">
      <h1 className="text-[clamp(26px,3vw,36px)] font-extrabold tracking-[-0.5px]">{t('title')}</h1>
      <p className="text-[17px] text-muted">{t('body')}</p>
      <Link href="/" className={buttonClasses({ variant: 'dark' })}>
        {t('home')}
      </Link>
    </div>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations('confirmation.error');
  return (
    <div role="alert" className="mx-auto flex max-w-[640px] flex-col items-start gap-4">
      <p className="text-[17px] font-semibold">{t('body')}</p>
      <button type="button" onClick={onRetry} className={buttonClasses({ variant: 'dark' })}>
        {t('retry')}
      </button>
    </div>
  );
}

function Skeleton() {
  const t = useTranslations('confirmation');
  return (
    <div aria-busy="true" className="mx-auto flex max-w-[1296px] animate-pulse flex-col gap-6">
      <span className="sr-only">{t('loading')}</span>
      <div className="h-10 w-2/3 rounded-xl bg-line" />
      <div className="h-24 rounded-[20px] bg-line" />
      <div className="h-64 rounded-[20px] bg-line" />
    </div>
  );
}
