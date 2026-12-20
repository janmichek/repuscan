import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { findChainBySlug } from '../../../shared/lib/explorer';
import { OwnerHead } from './OwnerHead';

const chain = findChainBySlug('base');
const address = '0x1111111111111111111111111111111111111111';

test('identifies the owner by address in the heading and page title', () => {
  if (!chain) throw new Error('the catalog is missing base');

  const { unmount } = render(<OwnerHead address={address} chain={chain} />);

  expect(screen.getByRole('heading', { level: 1, name: '0x1111…1111' })).toBeTruthy();
  expect(screen.getByText('owner')).toBeTruthy();
  expect(document.title).toBe('Owner 0x1111…1111 · Base · repuscan');

  unmount();
});
