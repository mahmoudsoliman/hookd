import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { buttonClasses } from './Button';
import { MenuIcon } from './icons';
import { Logo } from './Logo';

type Props = { variant: 'hero' | 'compact' };

const navLinks = [
  { key: 'fishing', hash: 'search' },
  { key: 'islands', hash: 'search' },
  { key: 'sunset', hash: 'search' },
  { key: 'how', hash: 'how' },
] as const;

/** `hero` is transparent over the landing image; `compact` is a solid bar for the other pages. */
export function SiteHeader({ variant }: Props) {
  const t = useTranslations('nav');
  const links = navLinks.map(({ key, hash }) => (
    <Link
      key={key}
      href={{ pathname: '/', hash }}
      className="text-white no-underline hover:text-sunset-light"
    >
      {t(key)}
    </Link>
  ));

  return (
    <header className={variant === 'compact' ? 'bg-navy' : 'relative'}>
      <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-x-4 gap-y-4 px-4 py-[18px] md:gap-x-10 md:px-8">
        <Logo />
        <nav aria-label={t('main')} className="hidden flex-wrap items-center gap-x-9 gap-y-2 text-base font-medium md:flex">
          {links}
        </nav>
        <div className="flex items-center gap-3">
          <Link href={{ pathname: '/', hash: 'manage' }} className={`${buttonClasses({ variant: 'primary' })} whitespace-nowrap`}>
            {t('manage')}
          </Link>
          <details className="group relative md:hidden">
            <summary
              aria-label={t('menu')}
              className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full text-white hover:bg-white/10 [&::-webkit-details-marker]:hidden"
            >
              <MenuIcon />
            </summary>
            <nav
              aria-label={t('main')}
              className="absolute end-0 top-full z-20 mt-2 flex min-w-52 flex-col gap-4 rounded-[20px] bg-navy p-5 text-base font-medium shadow-xl"
            >
              {links}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
