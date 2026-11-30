import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { ErrorBanner } from './Feedback';

describe('ErrorBanner', () => {
  test('shows the error with a retry button', () => {
    const retry = vi.fn();
    render(<ErrorBanner message="Sem conexão." onRetry={retry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.');
    fireEvent.click(screen.getByText('Tentar novamente'));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  test('turns into a loading card while retrying', () => {
    render(<ErrorBanner message="" retrying onRetry={vi.fn()} />);

    expect(screen.getByRole('status')).toHaveTextContent('Tentando conectar…');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText('Tentar novamente')).not.toBeInTheDocument();
  });

  test('renders nothing without an error or a retry', () => {
    const { container } = render(<ErrorBanner message="" onRetry={vi.fn()} />);

    expect(container).toBeEmptyDOMElement();
  });
});
