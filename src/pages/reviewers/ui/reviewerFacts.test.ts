import { describe, expect, it } from 'vitest';
import type { Address } from 'viem';
import { findChainBySlug, type ReviewerSummary } from '../../../shared/lib/explorer';
import { reviewerFacts, reviewerStatusFacts } from './reviewerFacts';

const FIRST: Address = '0x0000000000000000000000000000000000000001';
const SECOND: Address = '0x0000000000000000000000000000000000000002';

function reviewer(
  address: Address,
  rows: number,
  labels: ReviewerSummary['labels'] = []
): ReviewerSummary {
  return {
    address,
    rows,
    agents: 1,
    ratingAverage: null,
    labels,
    chainIds: [1],
  };
}

const reviewers = [reviewer(FIRST, 300, ['bulk']), reviewer(SECOND, 157)];

describe('reviewerFacts', () => {
  it('shows the index total and row count', () => {
    expect(
      reviewerFacts({
        reviewers,
        rowCount: 80_410,
        total: 37_844,
        knownReviewers: undefined,
        sampled: false,
      })
    ).toEqual([
      { value: '37,844', label: 'reviewers' },
      { value: '80,410', label: 'feedback rows' },
      {
        value: '1',
        label: 'flagged reviewers on this page',
        tone: 'warn',
        hint: 'Flags are calculated for the reviewers loaded on this page; other pages are not included.',
      },
    ]);
  });

  it('labels a live window as a sample instead of a total', () => {
    expect(
      reviewerFacts({
        reviewers,
        rowCount: 900,
        total: undefined,
        knownReviewers: 77,
        sampled: true,
      })
    ).toEqual([
      { value: '77', label: 'reviewers in sample' },
      { value: '900', label: 'feedback rows loaded' },
      {
        value: '1',
        label: 'flagged reviewers on this page',
        tone: 'warn',
        hint: 'Flags are calculated for the reviewers loaded on this page; other pages are not included.',
      },
    ]);
  });
});

describe('reviewerStatusFacts', () => {
  it('puts stale, sampled and failed warnings first with details in hints', () => {
    const chain = findChainBySlug('base');

    if (!chain) throw new Error('the catalog is missing base');

    const facts = reviewerStatusFacts({
      failed: [{ chain, message: 'rpc down' }],
      loaded: true,
      sampled: true,
      stale: true,
      staleSeconds: 3_600,
    });

    expect(facts).toEqual([
      {
        value: 'Index stale',
        label: '1h ago',
        tone: 'warn',
        hint: 'The index last synced 1h ago; totals and flags may lag the chains.',
      },
      {
        value: 'Live sample',
        label: 'index unavailable',
        tone: 'warn',
        hint: 'The index is unavailable; this is a live sample of the newest feedback, not the full directory.',
      },
      {
        value: 'Partial directory',
        label: '1 network left out',
        tone: 'warn',
        hint: 'Could not load feedback on Base; those networks are left out.',
      },
    ]);
  });
});
