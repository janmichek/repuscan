import { describe, expect, it } from 'vitest';
import { findChainBySlug } from '../../../shared/lib/explorer';
import { reviewerFacts, reviewerStatusFacts } from './reviewerFacts';

describe('reviewerFacts', () => {
  it('shows the index total, row count and total flagged reviewers', () => {
    expect(
      reviewerFacts({
        flagged: 18,
        rowCount: 80_410,
        total: 37_844,
        knownReviewers: undefined,
        sampled: false,
      })
    ).toEqual([
      { value: '37,844', label: 'reviewers' },
      { value: '80,410', label: 'feedback rows' },
      {
        value: '18',
        label: 'flagged reviewers',
        tone: 'warn',
        hint: 'Reviewers with at least one flag across the directory.',
      },
    ]);
  });

  it('labels a live window as a sample instead of a total', () => {
    expect(
      reviewerFacts({
        flagged: 2,
        rowCount: 900,
        total: undefined,
        knownReviewers: 77,
        sampled: true,
      })
    ).toEqual([
      { value: '77', label: 'reviewers in sample' },
      { value: '900', label: 'feedback rows loaded' },
      {
        value: '2',
        label: 'flagged reviewers in sample',
        tone: 'warn',
        hint: 'Flags are calculated for the reviewers in the loaded sample; the full directory is unavailable.',
      },
    ]);
  });

  it('omits the flag fact when no reviewer is flagged', () => {
    expect(
      reviewerFacts({
        flagged: 0,
        rowCount: 0,
        total: 0,
        knownReviewers: undefined,
        sampled: false,
      })
    ).toEqual([
      { value: '0', label: 'reviewers' },
      { value: '0', label: 'feedback rows' },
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
