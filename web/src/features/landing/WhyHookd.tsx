import { useTranslations } from 'next-intl';
import { LockIcon, ReceiptIcon, ShieldCheckIcon } from '@/components/icons';

const cards = [
  { key: 'verified', Icon: ShieldCheckIcon, tile: 'bg-sky text-link' },
  { key: 'allIn', Icon: ReceiptIcon, tile: 'bg-peach text-sunset-dark' },
  { key: 'deposit', Icon: LockIcon, tile: 'bg-mint text-mint-ink' },
] as const;

export function WhyHookd() {
  const t = useTranslations('landing.why');
  return (
    <section className="px-4 pb-[88px] md:px-8">
      <div className="mx-auto grid max-w-[1296px] grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-[18px]">
        {cards.map(({ key, Icon, tile }) => (
          <div key={key} className="flex gap-[18px] rounded-[20px] border border-line bg-white p-7">
            <div className={`flex size-[52px] shrink-0 items-center justify-center rounded-2xl ${tile}`}>
              <Icon size={26} />
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-[19px] font-bold">{t(`${key}.title`)}</h3>
              <p className="text-[15px] leading-relaxed text-muted">{t(`${key}.body`)}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
