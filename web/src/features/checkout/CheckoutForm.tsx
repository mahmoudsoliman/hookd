'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useId, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { api as defaultApi } from '@/api';
import { ApiError } from '@/api/errors';
import type { HookdApi, TripDetail } from '@/api/types';
import { buttonClasses } from '@/components/Button';
import { useRouter } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { toSearchQuery } from '@/lib/search-params';
import { isValidEmail, isValidName, normalizeEgyptianMobile } from '@/lib/validation';

type Query = { date: string; group_size: number; departure: string };
type Props = {
  trip: TripDetail;
  query: Query;
  api?: HookdApi;
  /** Called with the booking's next page (today the confirmation page). Defaults to navigating there. */
  onDone?: (url: string) => void;
};

type Field = 'name' | 'mobile' | 'email' | 'policy';

const noSubscribe = () => () => {};
/** False in the server HTML, true once React runs in the browser. */
const useHydrated = () => useSyncExternalStore(noSubscribe, () => true, () => false);
const FIELDS: Field[] = ['name', 'mobile', 'email', 'policy'];

export function CheckoutForm(props: Props) {
  return props.onDone ? <Form {...props} onDone={props.onDone} /> : <RoutedForm {...props} />;
}

function RoutedForm(props: Props) {
  // checkout_url is already locale-prefixed, and becomes the payment provider's page once
  // payments ship, so it goes to the plain Next router or straight to the browser.
  const router = useRouter();
  return (
    <Form
      {...props}
      onDone={(url) => (/^https?:\/\//.test(url) ? window.location.assign(url) : router.push(url))}
    />
  );
}

function Form({ trip, query, api = defaultApi, onDone }: Props & { onDone: (url: string) => void }) {
  const t = useTranslations('checkout');
  const tPolicy = useTranslations('policy');
  const locale = useLocale() as Locale;
  const id = useId();
  const ids = Object.fromEntries(FIELDS.map((f) => [f, `${id}-${f}`])) as Record<Field, string>;

  // One key per visit to this page, so a retried or doubled submit creates one booking.
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);
  // Before hydration a tap would submit natively as a GET, putting name, mobile and email in the URL.
  const hydrated = useHydrated();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return;
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') ?? '');
    const mobile = normalizeEgyptianMobile(String(data.get('mobile') ?? ''));
    const email = String(data.get('email') ?? '');
    const accepted = data.get('policy') === 'on';

    const next: Partial<Record<Field, string>> = {};
    if (!isValidName(name)) next.name = t('errors.name');
    if (!mobile) next.mobile = t('errors.mobile');
    if (!isValidEmail(email)) next.email = t('errors.email');
    if (!accepted) next.policy = t('errors.policy');
    setErrors(next);
    setApiError(null);
    const firstInvalid = FIELDS.find((f) => next[f]);
    if (firstInvalid) {
      document.getElementById(ids[firstInvalid])?.focus();
      return;
    }

    inFlight.current = true;
    setSubmitting(true);
    try {
      const res = await api.createBooking(
        {
          trip_id: trip.id,
          date: query.date,
          departure_time: query.departure,
          group_size: query.group_size,
          name: name.trim(),
          mobile: mobile!,
          email: email.trim(),
          language: locale,
          accepted_policy: true,
        },
        { idempotencyKey },
      );
      onDone(res.checkout_url);
    } catch (err) {
      setApiError(err instanceof ApiError ? err.code : 'unknown');
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  const fieldError = (f: Field) =>
    errors[f] && (
      <span id={`${ids[f]}-error`} className="text-sm font-medium text-sunset-dark">
        {errors[f]}
      </span>
    );
  const describedBy = (f: Field, hint?: string) =>
    [hint, errors[f] && `${ids[f]}-error`].filter(Boolean).join(' ') || undefined;
  const inputClass =
    'min-h-12 w-full rounded-2xl border border-line-strong bg-white px-4 text-base text-ink outline-none focus:border-link aria-[invalid=true]:border-sunset-dark';

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6 rounded-[20px] border border-line bg-white p-6">
      {apiError && <ApiErrorAlert code={apiError} trip={trip} query={query} />}

      <Labelled id={ids.name} label={t('name')} error={fieldError('name')}>
        <input
          id={ids.name}
          name="name"
          autoComplete="name"
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy('name')}
          className={inputClass}
        />
      </Labelled>

      <Labelled id={ids.mobile} label={t('mobile')} hint={t('mobileHint')} error={fieldError('mobile')}>
        <input
          id={ids.mobile}
          name="mobile"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          aria-invalid={errors.mobile ? true : undefined}
          aria-describedby={describedBy('mobile', `${ids.mobile}-hint`)}
          className={inputClass}
        />
      </Labelled>

      <Labelled id={ids.email} label={t('email')} hint={t('emailHint')} error={fieldError('email')}>
        <input
          id={ids.email}
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={describedBy('email', `${ids.email}-hint`)}
          className={inputClass}
        />
      </Labelled>

      <div className="flex flex-col gap-3">
        <div className="rounded-2xl bg-sand p-4">
          <h2 className="mb-1 font-semibold">{tPolicy('title')}</h2>
          <p className="text-[15px] leading-relaxed text-muted">{tPolicy('text')}</p>
        </div>
        <label htmlFor={ids.policy} className="flex cursor-pointer items-start gap-3">
          <input
            id={ids.policy}
            name="policy"
            type="checkbox"
            aria-invalid={errors.policy ? true : undefined}
            aria-describedby={describedBy('policy')}
            className="mt-1 size-5 accent-sunset"
          />
          <span>{t('acceptPolicy')}</span>
        </label>
        {fieldError('policy')}
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          disabled={!hydrated || submitting}
          className={`${buttonClasses({ variant: 'primary', size: 'lg' })} w-full`}
        >
          {submitting ? t('sending') : t('submit')}
        </button>
        <p className="text-center text-[15px] text-muted">{t('noPayment')}</p>
      </div>
    </form>
  );
}

function Labelled({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
      {hint && (
        <span id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </span>
      )}
      {error}
    </div>
  );
}

function ApiErrorAlert({ code, trip, query }: { code: string; trip: TripDetail; query: Query }) {
  const t = useTranslations('checkout.apiErrors');
  const back = { date: query.date, group_size: query.group_size };
  const link =
    code === 'slot_unavailable'
      ? { href: `/search?${toSearchQuery({ city: trip.city, ...back })}`, label: t('otherBoats') }
      : code === 'too_soon'
        ? { href: `/trips/${trip.id}?${toSearchQuery(back)}`, label: t('otherTime') }
        : null;
  const message = ['slot_unavailable', 'too_soon', 'group_too_large'].includes(code) ? t(code) : t('unknown');

  return (
    <div role="alert" className="flex flex-col gap-2 rounded-2xl bg-peach p-4">
      <p className="font-semibold">{message}</p>
      {link && (
        <Link href={link.href} className="font-semibold text-link">
          {link.label}
        </Link>
      )}
    </div>
  );
}
