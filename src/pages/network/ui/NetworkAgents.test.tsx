import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { findChainBySlug, type AgentActivity } from '../../../shared/lib/explorer';
import { renderWithRouter } from '../../../../test/renderWithRouter';
import { NetworkAgents } from './NetworkAgents';

const chain = findChainBySlug('base');

if (!chain) throw new Error('the catalog is missing base');

const rows: AgentActivity[] = [
  { tokenId: 1436n, agentName: 'Atlas Broker', rows: 477, reviewers: 4, average: 72 },
  { tokenId: 1598n, rows: 120, reviewers: 2, average: null },
];

describe('NetworkAgents', () => {
  it('shows an identicon for every busiest agent', async () => {
    const { container } = await renderWithRouter(<NetworkAgents rows={rows} chain={chain} />);

    expect(screen.getByText('Atlas Broker')).toBeTruthy();
    expect(container.querySelectorAll('tr.row-link .avatar')).toHaveLength(rows.length);
  });
});
