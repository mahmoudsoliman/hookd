import { useTranslations } from 'next-intl';
import { useId, type ReactNode } from 'react';
import type { CityId } from '@/api/types';
import { CalendarIcon, PinIcon, SearchIcon } from '@/components/icons';
import { DEFAULT_GROUP_SIZE, getNow, MAX_GROUP_SIZE, MIN_GROUP_SIZE } from '@/lib/config';
import { CITY_IDS, type SearchQueryErrors } from '@/lib/search-params';
import { tomorrowInCairo } from '@/lib/time';
import { GuestStepper } from './GuestStepper';

type Props = {
  variant: 'hero' | 'compact';
  /** Where the GET form submits, e.g. "/en/search". */
  action: string;
  defaults?: Partial<{ city: CityId; date: string; group_size: number }>;
  errors?: SearchQueryErrors;
  showCity?: boolean;
  submitLabel?: string;
};

const fieldClass =
  'flex min-w-0 items-center gap-3.5 rounded-3xl px-[18px] py-2.5 focus-within:bg-field-focus';
const controlClass = 'min-h-6 w-full border-0 bg-transparent p-0 text-[15px] text-muted outline-none';

function Divider() {
  return <span aria-hidden="true" className="hidden h-10 w-px shrink-0 bg-divider md:block" />;
}

function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <span id={id} className="text-sm font-medium text-sunset-dark">
      {children}
    </span>
  );
}

/**
 * Destination, date and group size as a native GET form, so search works without
 * JavaScript. Field order makes the URL read city=…&date=…&group_size=….
 */
export function SearchForm({ variant, action, defaults = {}, errors = {}, showCity = true, submitLabel }: Props) {
  const t = useTranslations('search');
  const id = useId();
  const ids = { city: `${id}-city`, date: `${id}-date`, group: `${id}-group` };
  // A missing field is just the gate asking for it (a shared link, a "Change" link): only
  // values the guest got wrong get a message.
  const explain = (field: 'city' | 'date' | 'group_size') => {
    const e = errors[field];
    return e && e !== 'missing' ? t(`errors.${field}.${e}`) : undefined;
  };
  const err = { city: explain('city'), date: explain('date'), group: explain('group_size') };
  const hero = variant === 'hero';

  return (
    <form
      id={hero ? 'search' : undefined}
      action={action}
      method="get"
      aria-label={t('form.label')}
      className={`flex scroll-mt-6 flex-col gap-1 bg-white p-2.5 text-ink md:flex-row md:flex-wrap md:items-center ${
        hero ? 'max-w-[900px] rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.3)]' : 'rounded-[28px] shadow-sm'
      }`}
    >
      {showCity && (
        <>
          <div className={`${fieldClass} md:flex-[1_1_190px]`}>
            <PinIcon className="shrink-0" />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <label htmlFor={ids.city} className="text-base font-semibold">
                {t('form.destination')}
              </label>
              <select
                id={ids.city}
                name="city"
                defaultValue={defaults.city ?? CITY_IDS[0]}
                aria-describedby={err.city ? `${ids.city}-error` : undefined}
                aria-invalid={err.city ? true : undefined}
                className={controlClass}
              >
                {CITY_IDS.map((city) => (
                  <option key={city} value={city}>
                    {t(`cities.${city}`)}
                  </option>
                ))}
              </select>
              <FieldError id={`${ids.city}-error`}>{err.city}</FieldError>
            </div>
          </div>
          <Divider />
        </>
      )}

      <div className={`${fieldClass} md:flex-[1_1_190px]`}>
        <CalendarIcon className="shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <label htmlFor={ids.date} className="text-base font-semibold">
            {t('form.date')}
          </label>
          <input
            id={ids.date}
            type="date"
            name="date"
            required
            min={tomorrowInCairo(getNow())}
            defaultValue={defaults.date}
            aria-describedby={err.date ? `${ids.date}-error` : undefined}
            aria-invalid={err.date ? true : undefined}
            className={controlClass}
          />
          <FieldError id={`${ids.date}-error`}>{err.date}</FieldError>
        </div>
      </div>
      <Divider />

      <div className={`${fieldClass} md:flex-[1_1_210px]`}>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <GuestStepper
            name="group_size"
            defaultValue={defaults.group_size ?? DEFAULT_GROUP_SIZE}
            min={MIN_GROUP_SIZE}
            max={MAX_GROUP_SIZE}
            describedBy={err.group ? `${ids.group}-error` : undefined}
          />
          <FieldError id={`${ids.group}-error`}>{err.group}</FieldError>
        </div>
      </div>

      <button
        type="submit"
        className={`inline-flex items-center justify-center gap-2.5 rounded-[30px] border-0 bg-sunset px-9 font-bold text-white hover:bg-sunset-dark ${
          hero ? 'min-h-[60px] text-[19px]' : 'min-h-[52px] text-[17px]'
        }`}
      >
        <SearchIcon size={22} />
        {submitLabel ?? t('form.submit')}
      </button>
    </form>
  );
}
