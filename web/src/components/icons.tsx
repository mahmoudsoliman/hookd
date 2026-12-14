import type { ReactNode, SVGProps } from 'react';

// Stroke icons copied from the Option D design. Decorative: always aria-hidden.

type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & { size?: number };

function Icon({ size = 24, strokeWidth = 1.8, children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export const PinIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </Icon>
);

export const CalendarIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
    <path d="M3.5 10h17" />
    <path d="M8 3v4" />
    <path d="M16 3v4" />
  </Icon>
);

export const UserIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20c0-3.6 3.1-6.5 7-6.5s7 2.9 7 6.5" />
  </Icon>
);

export const UsersIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c0-3.4 2.9-6 6.5-6s6.5 2.6 6.5 6" />
    <path d="M16 4.5a3.5 3.5 0 010 7" />
    <path d="M21.5 20c0-2.6-1.6-4.8-4-5.6" />
  </Icon>
);

export const SearchIcon = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </Icon>
);

/** Points forward; mirrored in RTL. */
export const ArrowIcon = ({ className = '', ...p }: IconProps) => (
  <Icon strokeWidth={2} className={`rtl:-scale-x-100 ${className}`} {...p}>
    <path d="M5 12h14" />
    <path d="M13 6l6 6-6 6" />
  </Icon>
);

export const FishIcon = (p: IconProps) => (
  <Icon strokeWidth={1.2} {...p}>
    <path d="M5 12c2.5-3.5 6-5 9.5-5S20 9 21.5 12c-1.5 3-4 5-7 5S7.5 15.5 5 12z" />
    <path d="M5 12L2 9" />
    <path d="M5 12l-3 3" />
    <circle cx="17" cy="11" r="0.8" />
  </Icon>
);

export const IslandIcon = (p: IconProps) => (
  <Icon strokeWidth={1.2} {...p}>
    <path d="M3 9h14v4a3 3 0 01-3 3h-2l-2-2-2 2H6a3 3 0 01-3-3z" />
    <path d="M20 4v10a3 3 0 01-3 3" />
  </Icon>
);

export const SunsetIcon = (p: IconProps) => (
  <Icon strokeWidth={1.2} {...p}>
    <path d="M3 18h18" />
    <path d="M7 18a5 5 0 0110 0" />
    <path d="M12 6v3" />
    <path d="M5 11l2 1.5" />
    <path d="M19 11l-2 1.5" />
    <path d="M7 21h10" />
  </Icon>
);

export const BoatIcon = (p: IconProps) => (
  <Icon strokeWidth={1.2} {...p}>
    <path d="M2.5 15h19l-3 4.5H5.5z" />
    <path d="M6 15l1.5-4h9l2 4" />
    <path d="M9.5 11V8h5l1.5 3" />
  </Icon>
);

export const ShieldCheckIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
    <path d="M8.5 12l2.5 2.5 4.5-5" />
  </Icon>
);

export const ReceiptIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z" />
    <path d="M9 8h6" />
    <path d="M9 12h6" />
  </Icon>
);

export const LockIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="4" y="10" width="16" height="11" rx="2" />
    <path d="M8 10V7a4 4 0 018 0v3" />
  </Icon>
);

export const CheckIcon = (p: IconProps) => (
  <Icon strokeWidth={2.2} {...p}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icon>
);

export const ClockIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Icon>
);

export const MenuIcon = (p: IconProps) => (
  <Icon strokeWidth={2} {...p}>
    <path d="M4 7h16" />
    <path d="M4 12h16" />
    <path d="M4 17h16" />
  </Icon>
);
