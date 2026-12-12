import { describe, expect, it } from 'vitest';
import type { Address } from 'viem';
import type { ReviewerSummary } from '../../../shared/lib/explorer';
import { reviewerFacts } from './reviewerFacts';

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
      { value: '1', label: 'flagged in view', tone: 'warn' },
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
      { value: '1', label: 'flagged in view', tone: 'warn' },
    ]);
  });
});
