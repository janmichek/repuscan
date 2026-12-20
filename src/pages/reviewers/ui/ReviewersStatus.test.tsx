import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReviewersStatus } from './ReviewersStatus';

afterEach(cleanup);

const headers = ['Reviewer', 'Reviews'];

function status(overrides: Partial<Parameters<typeof ReviewersStatus>[0]> = {}) {
  return (
    <ReviewersStatus
      loaded
      error={undefined}
      headers={headers}
      onRetry={vi.fn()}
      onRetryIndex={vi.fn()}
      {...overrides}
    />
  );
}

describe('ReviewersStatus', () => {
  it('renders nothing once loaded without an index error', () => {
    const { container } = render(status());

    expect(container.textContent).toBe('');
  });

  it('reports a failed index request with a retry instead of calling the index unavailable', () => {
    render(status({ indexError: 'request failed with 503' }));

    expect(
      screen.getByText(/Could not load the reviewer index: request failed with 503/)
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
  });
});
