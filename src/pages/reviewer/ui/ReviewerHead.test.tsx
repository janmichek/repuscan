import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { findChainBySlug } from '../../../shared/lib/explorer';
import { ReviewerHead } from './ReviewerHead';

const chain = findChainBySlug('base');
const address = '0x1111111111111111111111111111111111111111';

test('identifies the reviewer by address and keeps Explorer top right', () => {
  if (!chain) throw new Error('the catalog is missing base');

  const { container } = render(<ReviewerHead chain={chain} address={address} />);
  const explorer = screen.getByRole('link', { name: /Explorer/ });

  expect(screen.getByRole('heading', { level: 1, name: 'Reviewer' })).toBeTruthy();
  expect(screen.getAllByText(address)).toHaveLength(1);
  expect(screen.getByText('Reviewer')).toBeTruthy();
  expect(document.title).toBe('Reviewer 0x1111…1111 · Base · repuscan');
  expect(container.querySelector('.entity-head-actions')?.contains(explorer)).toBe(true);
});
