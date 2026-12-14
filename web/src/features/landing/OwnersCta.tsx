import { useTranslations } from 'next-intl';
import { buttonClasses } from '@/components/Button';
import { CONTACT_EMAIL } from '@/lib/config';

export function OwnersCta() {
  const t = useTranslations('landing.owners');
  return (
    <section id="owners" className="px-4 pt-20 md:px-8">
      <div className="mx-auto flex max-w-[1296px] flex-wrap items-center justify-between gap-8 rounded-[28px] bg-peach p-[clamp(24px,4vw,56px)]">
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-3">
          <h2 className="text-[clamp(26px,2.8vw,38px)] font-extrabold tracking-[-0.5px]">{t('title')}</h2>
          <p className="max-w-[620px] text-[17px] leading-relaxed text-muted-strong">{t('body')}</p>
        </div>
        <a href={`mailto:${CONTACT_EMAIL}`} className={`shrink-0 ${buttonClasses({ variant: 'dark', size: 'lg' })}`}>
          {t('cta')}
        </a>
      </div>
    </section>
  );
}
