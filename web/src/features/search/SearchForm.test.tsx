import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithIntl } from '@/test/render';
import { SearchForm } from './SearchForm';

test('is a GET form to the search page with gated fields', () => {
  renderWithIntl(<SearchForm variant="hero" action="/en/search" />);
  const form = screen.getByRole('form', { name: 'Find a boat' });
  expect(form).toHaveAttribute('action', '/en/search');
  expect(form).toHaveAttribute('method', 'get');
  expect(screen.getByLabelText('Date')).toBeRequired();
  expect(screen.getByLabelText('Date')).toHaveAttribute('min', '2027-03-02');
});
test('guest stepper stays within 1–40', async () => {
  renderWithIntl(<SearchForm variant="hero" action="/en/search" />);
  expect(screen.getByText('2 guests')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Fewer guests' }));
  expect(screen.getByText('1 guest')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Fewer guests' })).toBeDisabled();
  expect(document.querySelector('input[name="group_size"]')).toHaveValue('1');
});
test('defaults prefill the form', () => {
  renderWithIntl(<SearchForm variant="compact" action="/en/search" defaults={{ city: 'el-gouna', date: '2027-03-10', group_size: 7 }} />);
  expect(screen.getByLabelText('Destination')).toHaveValue('el-gouna');
  expect(screen.getByText('7 guests')).toBeInTheDocument();
});
test('a link without date or group shows no errors', () => {
  renderWithIntl(<SearchForm variant="compact" action="/en/search" errors={{ city: 'missing', date: 'missing', group_size: 'missing' }} />);
  for (const m of ['Choose a destination', 'Pick a date', 'Choose your group size']) expect(screen.queryByText(m)).toBeNull();
});
test('invalid and too-soon values are explained', () => {
  renderWithIntl(<SearchForm variant="compact" action="/en/search" errors={{ date: 'too_soon', group_size: 'invalid' }} />);
  expect(screen.getByText('Pick a date from tomorrow on')).toBeInTheDocument();
  expect(screen.getByText('Choose between 1 and 40 guests')).toBeInTheDocument();
});
