import Image from 'next/image';
import { Link } from '@/i18n/navigation';

/** The "Hook’d" wordmark (an image, not a font), linking home. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex shrink-0 ${className}`}>
      <Image src="/images/logo-white.png" alt="Hook’d" width={150} height={50} className="h-10 w-auto md:h-[50px]" />
    </Link>
  );
}
