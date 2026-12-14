const EGYPTIAN_MOBILE = /^01[0125]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Arabic-Indic (٠–٩) and Eastern Arabic-Indic (۰–۹) digits → ASCII, as typed on an Arabic keyboard. */
function toAsciiDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) & 0xf));
}

/**
 * Accepts an Egyptian mobile number however it's typed or pasted (+20, 0020, spaces,
 * dashes, Arabic digits, invisible direction marks) and returns it as '01XXXXXXXXX', or null if it isn't one.
 */
export function normalizeEgyptianMobile(input: string): string | null {
  // \p{Cf}: invisible direction marks (LRM, LRE…PDF) that phones add around a pasted number.
  let digits = toAsciiDigits(input).replace(/\p{Cf}/gu, '').trim().replace(/[\s\-.()]/g, '');
  const international = digits.match(/^(?:\+|00)20(\d+)$/);
  if (international) digits = `0${international[1].replace(/^0/, '')}`;
  return EGYPTIAN_MOBILE.test(digits) ? digits : null;
}

export function isValidEmail(input: string): boolean {
  return EMAIL.test(input.trim());
}

export function isValidName(input: string): boolean {
  const length = input.trim().length;
  return length >= 2 && length <= 80;
}
