import { useTranslations } from 'next-intl';
import type { TripDetail } from '@/api/types';
import { VerifiedBadge } from '@/components/VerifiedBadge';

export function VerificationStatus({ verification }: { verification: TripDetail['verification'] }) {
  const t = useTranslations('trip');
  if (verification) return <VerifiedBadge verifiedOn={verification.verified_on} variant="full" />;
  return <p className="rounded-2xl bg-peach px-4 py-3 text-[15px] font-semibold text-muted-strong">{t('unverified')}</p>;
}
