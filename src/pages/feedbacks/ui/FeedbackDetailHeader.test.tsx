import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import {
  findChainBySlug,
  type AgentDetail,
  type ChainInfo,
  type Feedback,
} from '../../../shared/lib/explorer';
import { renderWithRouter } from '../../../../test/renderWithRouter';
import { FeedbackDetailHeader } from './FeedbackDetailHeader';

function requireChain(slug: string): ChainInfo {
  const found = findChainBySlug(slug);

  if (!found) throw new Error(`the catalog is missing ${slug}`);

  return found;
}

const chain = requireChain('base');

const agent: AgentDetail = {
  chainId: chain.chainId,
  tokenId: 123n,
  owner: null,
  agentURI: null,
  agentWallet: null,
  reputation: null,
  feedback: [],
};

function row(index: number | undefined, revoked = false): Feedback {
  const base: Feedback = {
    client: '0x1111111111111111111111111111111111111111',
    value: 90,
    revoked,
  };

  return index === undefined ? base : { ...base, index };
}

function header(feedback: Feedback) {
  return (
    <FeedbackDetailHeader
      slug={chain.slug}
      id="123"
      name="Atlas Broker"
      chain={chain}
      agent={agent}
      row={feedback}
    />
  );
}

describe('FeedbackDetailHeader', () => {
  test('leads with the feedback number and links the agent by name', async () => {
    await renderWithRouter(header(row(7)));

    expect(screen.getByRole('heading', { level: 1, name: 'Feedback #7' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Atlas Broker/ })).toBeTruthy();
    expect(document.title).toBe('Feedback #7 · Atlas Broker · Base · repuscan');
  });

  test('falls back to a generic feedback heading when the index is unknown', async () => {
    await renderWithRouter(header(row(undefined, true)));

    expect(screen.getByRole('heading', { level: 1, name: 'Feedback detail' })).toBeTruthy();
    expect(screen.getByText('revoked')).toBeTruthy();
    expect(document.title).toBe('Feedback detail · Atlas Broker · Base · repuscan');
  });
});
