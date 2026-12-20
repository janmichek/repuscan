import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { findChainBySlug } from '../../../shared/lib/explorer';
import { OwnerHead } from './OwnerHead';

const chain = findChainBySlug('base');
const address = '0x1111111111111111111111111111111111111111';

test('identifies the owner by address in the heading and page title', () => {
  if (!chain) throw new Error('the catalog is missing base');

  const { unmount } = render(<OwnerHead address={address} chain={chain} />);

  expect(screen.getByRole('heading', { level: 1, name: 'Owner' })).toBeTruthy();
  expect(screen.getAllByText(address)).toHaveLength(1);
  expect(screen.getByText('Owner')).toBeTruthy();
  expect(document.title).toBe('Owner 0x1111…1111 · Base · repuscan');

  unmount();
});

test('titles the cross-chain owner view as all networks', () => {
  const { unmount } = render(<OwnerHead address={address} />);

  expect(screen.getByRole('heading', { level: 1, name: 'Owner' })).toBeTruthy();
  expect(screen.getByText(address)).toBeTruthy();
  expect(document.title).toBe('Owner 0x1111…1111 · All networks · repuscan');

  unmount();
});
