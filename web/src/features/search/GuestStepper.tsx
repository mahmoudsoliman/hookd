'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { UserIcon } from '@/components/icons';

type Props = {
  name: string;
  defaultValue: number;
  min: number;
  max: number;
  describedBy?: string;
};

const stepClass =
  'flex size-[26px] items-center justify-center rounded-full border border-line-strong bg-white text-base leading-none text-ink disabled:cursor-not-allowed disabled:opacity-40';

/** "−"/"+" group size control; the value is submitted through a hidden input. */
export function GuestStepper({ name, defaultValue, min, max, describedBy }: Props) {
  const t = useTranslations('search.form');
  const [value, setValue] = useState(defaultValue);
  const labelId = useId();

  return (
    <div className="flex items-center gap-3.5">
      <UserIcon className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span id={labelId} className="text-base font-semibold">
          {t('guests')}
        </span>
        <div role="group" aria-labelledby={labelId} aria-describedby={describedBy} className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label={t('fewer')}
            className={stepClass}
            disabled={value <= min}
            onClick={() => setValue((v) => Math.max(min, v - 1))}
          >
            −
          </button>
          <span aria-live="polite" className="min-w-16 text-center text-[15px] text-muted">
            {t('guestCount', { count: value })}
          </span>
          <button
            type="button"
            aria-label={t('more')}
            className={stepClass}
            disabled={value >= max}
            onClick={() => setValue((v) => Math.min(max, v + 1))}
          >
            +
          </button>
        </div>
      </div>
      <input type="hidden" name={name} value={value} />
    </div>
  );
}
