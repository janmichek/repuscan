import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { findChainBySlug, type AgentDetail, type Feedback } from '../../../shared/lib/explorer';
import { feedbackDetailFallback } from './feedbackDetailFallback';

const chain = findChainBySlug('base');

if (!chain) throw new Error('the catalog is missing base');

const agent: AgentDetail = {
  chainId: chain.chainId,
  tokenId: 123n,
  owner: null,
  agentURI: null,
  agentWallet: null,
  reputation: null,
  feedback: [],
};

const row: Feedback = {
  client: '0x1111111111111111111111111111111111111111',
  value: 90,
  revoked: false,
  index: 3,
};

function loadedQuery() {
  return { data: agent, loading: false, reload: () => {} };
}

describe('feedbackDetailFallback', () => {
  test('renders nothing when the requested feedback row exists', () => {
    const fallback = feedbackDetailFallback({
      query: loadedQuery(),
      chain,
      agent,
      row,
      id: '123',
      index: '3',
    });

    expect(fallback).toBeUndefined();
  });

  test('explains a link whose feedback row is missing instead of a blank page', () => {
    render(
      <>
        {feedbackDetailFallback({
          query: loadedQuery(),
          chain,
          agent,
          row: undefined,
          id: '123',
          index: '3',
        })}
      </>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Feedback #3 not found' })).toBeTruthy();
  });
});
