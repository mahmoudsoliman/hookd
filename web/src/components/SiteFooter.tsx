import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CONTACT_EMAIL } from '@/lib/config';
import { Logo } from './Logo';

const linkClass = 'text-on-dark-muted no-underline hover:text-sunset-light';

export function SiteFooter() {
  const t = useTranslations('footer');
  return (
    <footer className="mt-auto bg-navy-deep px-4 pt-12 pb-8 text-on-dark-muted md:px-8">
      <div className="mx-auto flex max-w-[1296px] flex-wrap items-center justify-between gap-6">
        <Logo />
        <nav aria-label={t('label')} className="flex flex-wrap gap-x-7 gap-y-3 text-[15px]">
          <Link href={{ pathname: '/', hash: 'how' }} className={linkClass}>{t('how')}</Link>
          <Link href={{ pathname: '/', hash: 'policy' }} className={linkClass}>{t('policy')}</Link>
          <Link href={{ pathname: '/', hash: 'owners' }} className={linkClass}>{t('owners')}</Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className={linkClass}>{t('contact')}</a>
        </nav>
        <span className="text-sm text-on-dark-faint">{t('copyright')}</span>
      </div>
    </footer>
  );
}
