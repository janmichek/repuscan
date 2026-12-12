import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ReviewersStatus } from './ReviewersStatus';

afterEach(cleanup);

const headers = ['Reviewer', 'Reviews'];

function status(overrides: Partial<Parameters<typeof ReviewersStatus>[0]> = {}) {
  return (
    <ReviewersStatus
      failed={[]}
      loaded
      error={undefined}
      headers={headers}
      sampled
      stale={false}
      staleSeconds={0}
      onRetry={vi.fn()}
      onRetryIndex={vi.fn()}
      {...overrides}
    />
  );
}

describe('ReviewersStatus', () => {
  it('says the index is unavailable when it never had rows', () => {
    render(status());

    expect(screen.getByText(/The index is unavailable/)).toBeTruthy();
    expect(screen.queryByText(/Could not load the reviewer index/)).toBeNull();
  });

  it('reports a failed index request with a retry instead of calling the index unavailable', () => {
    render(status({ indexError: 'request failed with 503' }));

    expect(
      screen.getByText(/Could not load the reviewer index: request failed with 503/)
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
    expect(screen.queryByText(/The index is unavailable/)).toBeNull();
  });
});
