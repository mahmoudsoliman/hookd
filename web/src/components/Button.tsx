import type { ComponentProps } from 'react';
import { Link } from '@/i18n/navigation';

type Variant = 'primary' | 'dark' | 'ghost';
type Size = 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary: 'bg-sunset text-white hover:bg-sunset-dark disabled:bg-sunset/50',
  dark: 'bg-navy text-white hover:bg-navy-deep disabled:bg-navy/50',
  ghost: 'border border-line-strong bg-white text-ink hover:bg-field-focus',
};

const sizes: Record<Size, string> = {
  md: 'min-h-[46px] px-4 text-[15px] md:px-6 md:text-base',
  lg: 'min-h-14 px-8 text-[17px]',
};

export function buttonClasses({ variant = 'primary', size = 'md' }: { variant?: Variant; size?: Size } = {}) {
  return `inline-flex items-center justify-center gap-2.5 rounded-full font-bold no-underline transition-colors disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]}`;
}

type Common = { variant?: Variant; size?: Size };
type ButtonProps =
  | (Common & { as?: 'button' } & ComponentProps<'button'>)
  | (Common & { as: 'a' } & ComponentProps<typeof Link>);

/** Pill button; `as="a"` renders a locale-aware link styled the same. */
export function Button(props: ButtonProps) {
  if (props.as === 'a') {
    const { as: _as, variant, size, className = '', ...rest } = props;
    return <Link className={`${buttonClasses({ variant, size })} ${className}`} {...rest} />;
  }
  const { as: _as, variant, size, className = '', type = 'button', ...rest } = props;
  return <button type={type} className={`${buttonClasses({ variant, size })} ${className}`} {...rest} />;
}
