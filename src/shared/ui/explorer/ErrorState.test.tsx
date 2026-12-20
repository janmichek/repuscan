import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { ErrorState } from './ErrorState';

afterEach(cleanup);

describe('ErrorState', () => {
  test('uses the blank-state layout and retries', () => {
    const onRetry = vi.fn();

    render(<ErrorState message="Could not load owners: request failed" onRetry={onRetry} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Could not load owners: request failed' })
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  test('can sit inside a section without a retry action', () => {
    render(<ErrorState message="Nothing to show" titleLevel={2} compact />);

    expect(screen.getByRole('heading', { level: 2, name: 'Nothing to show' })).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
