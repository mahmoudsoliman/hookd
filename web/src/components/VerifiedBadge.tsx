import { useTranslations } from 'next-intl';
import { formatTripDate } from '@/lib/time';
import { ShieldCheckIcon } from './icons';

type Props = { verifiedOn: string | null; variant: 'chip' | 'full' };

export function VerifiedBadge({ verifiedOn, variant }: Props) {
  const t = useTranslations('badge');
  if (!verifiedOn) return null;

  if (variant === 'chip') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-sm font-semibold text-link">
        <ShieldCheckIcon size={16} />
        <span>{t('verified')}</span>
      </span>
    );
  }
  return (
    <p className="flex items-center gap-3 rounded-2xl bg-sky px-4 py-3 text-[15px] font-semibold text-link">
      <ShieldCheckIcon size={22} />
      <span>{t('verifiedOn', { date: formatTripDate(verifiedOn) })}</span>
    </p>
  );
}
