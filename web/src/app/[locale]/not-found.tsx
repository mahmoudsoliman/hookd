import { useTranslations } from 'next-intl';
import { buttonClasses } from '@/components/Button';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <>
      <SiteHeader variant="compact" />
      <main className="px-4 py-20 md:px-8">
        <div className="mx-auto flex max-w-[640px] flex-col items-start gap-4">
          <h1 className="text-[clamp(28px,3vw,40px)] font-extrabold tracking-[-0.5px]">{t('title')}</h1>
          <p className="text-[17px] text-muted">{t('body')}</p>
          <Link href="/" className={buttonClasses({ variant: 'dark' })}>
            {t('home')}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
