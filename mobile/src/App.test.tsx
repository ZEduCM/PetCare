import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import App from './App';

test('opens on the login page when there is no session', async () => {
  render(<App />);

  expect(await screen.findByRole('heading', { name: 'Bem-vindo ao PetCare' })).toBeInTheDocument();
  expect(screen.getByText(/demo@petcare\.com/)).toBeInTheDocument();
});
