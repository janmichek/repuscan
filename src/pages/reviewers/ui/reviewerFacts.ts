import type { ReviewerSummary } from '../../../shared/lib/explorer';
import type { TableColumn } from '../../../shared/ui';
import { PageHeader } from '../../../shared/ui';

type PageFact = NonNullable<Parameters<typeof PageHeader>[0]['facts']>[number];

export const REVIEWERS_NOTE =
  'Flags use the same rules as Network health; a flag is a prompt to look closer, not a verdict.';

export function reviewerColumns(all: boolean): TableColumn<ReviewerSummary>[] {
  const columns: TableColumn<ReviewerSummary>[] = [
    {
      key: 'reviewer',
      label: 'Reviewer',
      value: (reviewer) => reviewer.address.toLowerCase(),
    },
    { key: 'reviews', label: 'Reviews', numeric: true, value: (reviewer) => reviewer.rows },
    { key: 'agents', label: 'Agents', numeric: true, value: (reviewer) => reviewer.agents },
  ];

  if (all) columns.push({ key: 'networks', label: 'Networks', static: true });

  columns.push(
    {
      key: 'average',
      label: 'Avg rating',
      numeric: true,
      hint: 'Scored ratings only, normalised to 0–100',
      value: (reviewer) => reviewer.ratingAverage,
    },
    { key: 'flags', label: 'Flags', value: (reviewer) => reviewer.labels.length }
  );

  return columns;
}

type FactsInput = {
  reviewers: ReviewerSummary[];
  rowCount: number;
  total: number | undefined;
  knownReviewers: number | undefined;
  sampled: boolean;
};

export function reviewerFacts({
  reviewers,
  rowCount,
  total,
  knownReviewers,
  sampled,
}: FactsInput): PageFact[] {
  const flagged = reviewers.filter((reviewer) => reviewer.labels.length).length;
  const known = sampled ? (knownReviewers ?? reviewers.length) : (total ?? reviewers.length);

  let knownLabel = known === 1 ? 'reviewer' : 'reviewers';

  if (sampled) knownLabel = 'reviewers in sample';

  const facts: PageFact[] = [
    {
      value: known.toLocaleString(),
      label: knownLabel,
    },
    {
      value: rowCount.toLocaleString(),
      label: sampled ? 'feedback rows loaded' : 'feedback rows',
    },
  ];

  if (flagged)
    facts.push({ value: flagged.toLocaleString(), label: 'flagged in view', tone: 'warn' });

  return facts;
}
