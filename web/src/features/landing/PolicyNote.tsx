import { useTranslations } from 'next-intl';

export function PolicyNote() {
  const t = useTranslations('policy');
  return (
    <section id="policy" className="px-4 py-20 md:px-8">
      <div className="mx-auto flex max-w-[1296px] flex-col gap-3">
        <h2 className="text-[clamp(24px,2.4vw,30px)] font-extrabold tracking-[-0.5px]">{t('title')}</h2>
        <p className="max-w-[760px] text-[17px] leading-relaxed text-muted">{t('text')}</p>
      </div>
    </section>
  );
}
