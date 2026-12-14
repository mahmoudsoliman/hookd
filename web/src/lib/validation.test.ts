import { isValidEmail, isValidName, normalizeEgyptianMobile } from './validation';

test.each([
  ['01012345678', '01012345678'], ['+201012345678', '01012345678'], ['00201012345678', '01012345678'],
  ['010 1234 5678', '01012345678'], ['٠١٠١٢٣٤٥٦٧٨', '01012345678'], ['+20 115-123-4567', '01151234567'],
  // Pasted from Contacts on an Arabic-locale phone: wrapped in invisible LRE…PDF or led by an LRM.
  ['\u202a+20 10 1234 5678\u202c', '01012345678'], ['\u200e01012345678', '01012345678'],
])('accepts %s', (input, out) => expect(normalizeEgyptianMobile(input)).toBe(out));
test.each(['0101234567', '01312345678', '+441012345678', '', 'abc'])('rejects %s', (input) =>
  expect(normalizeEgyptianMobile(input)).toBeNull());
test('email and name', () => {
  expect(isValidEmail(' a@b.co ')).toBe(true);
  expect(isValidEmail('a@b')).toBe(false);
  expect(isValidName(' M ')).toBe(false);
});
