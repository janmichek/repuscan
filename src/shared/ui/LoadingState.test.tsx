import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { LoadingState } from './LoadingState';

describe('LoadingState', () => {
  test('renders the loading label', () => {
    render(<LoadingState label="Loading agents" />);

    expect(screen.getByText('Loading agents')).toBeTruthy();
  });

  test('falls back to a plain loading label', () => {
    render(<LoadingState />);

    // BrandLoader marks an explicitly supplied label as visible; if LoadingState
    // dropped its fallback, BrandLoader's own default would render it sr-only.
    expect(screen.getByText('Loading').className).toBe('brand-loader-label');
  });
});
