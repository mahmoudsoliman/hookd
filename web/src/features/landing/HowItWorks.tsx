import { useTranslations } from 'next-intl';

const steps = ['search', 'request', 'confirm', 'enjoy'] as const;

export function HowItWorks() {
  const t = useTranslations('landing.how');
  return (
    <section id="how" className="bg-navy px-4 py-[88px] text-white md:px-8">
      <div className="mx-auto flex max-w-[1296px] flex-col gap-12">
        <h2 className="text-[clamp(28px,3vw,40px)] font-extrabold tracking-[-0.5px]">{t('title')}</h2>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-8">
          {steps.map((step, i) => (
            <li key={step} className="flex flex-col gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-sunset text-lg font-extrabold">
                {i + 1}
              </span>
              <strong className="text-[19px] font-bold">{t(`${step}.title`)}</strong>
              <span className="text-[15px] leading-relaxed text-on-dark-muted">{t(`${step}.body`)}</span>
            </li>
          ))}
        </ol>
        <p id="manage" className="scroll-mt-6 rounded-[20px] border border-white/15 px-6 py-5 text-[17px] text-on-dark">
          {t('manage')}
        </p>
      </div>
    </section>
  );
}
