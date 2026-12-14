export const MIN_GROUP_SIZE = 1;
export const MAX_GROUP_SIZE = 40;
export const DEFAULT_GROUP_SIZE = 2;
export const CONTACT_EMAIL = 'hello@hookd.example';

/** The app's only clock. NEXT_PUBLIC_MOCK_NOW freezes it for tests and demos. */
export function getNow(): Date {
  const mock = process.env.NEXT_PUBLIC_MOCK_NOW;
  return mock ? new Date(mock) : new Date();
}
