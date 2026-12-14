import { screen } from '@testing-library/react';
import { renderWithIntl } from '@/test/render';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { VerifiedBadge } from './VerifiedBadge';

test('verified badge shows the check date', () => {
  renderWithIntl(<VerifiedBadge verifiedOn="2027-02-12" variant="full" />);
  expect(screen.getByText('Hook’d Verified · checked on Fri 12 Feb 2027')).toBeInTheDocument();
});
test('no badge for unverified boats', () => {
  const { container } = renderWithIntl(<VerifiedBadge verifiedOn={null} variant="chip" />);
  expect(container).toBeEmptyDOMElement();
});
test('footer exposes policy, owners and contact links', () => {
  renderWithIntl(<SiteFooter />);
  expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', 'mailto:hello@hookd.example');
  expect(screen.getByRole('link', { name: 'Cancellation policy' })).toHaveAttribute('href', '/en#policy');
});
test('header has the logo and manage-booking link', () => {
  renderWithIntl(<SiteHeader variant="compact" />);
  expect(screen.getByRole('img', { name: 'Hook’d' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Manage booking' })).toHaveAttribute('href', '/en#manage');
});
