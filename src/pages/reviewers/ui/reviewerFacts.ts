import type { ChainFailure, ReviewerSummary } from '../../../shared/lib/explorer';
import { formatDuration } from '../../../shared/lib/explorer';
import type { PageFact, TableColumn } from '../../../shared/ui';

type StatusInput = {
  failed: ChainFailure[];
  loaded: boolean;
  sampled: boolean;
  stale: boolean;
  staleSeconds: number;
};

function staleNote(seconds: number): string {
  if (seconds < 60) return 'The index has not caught up with the chains; totals and flags may lag.';

  return `The index last synced ${formatDuration(seconds)} ago; totals and flags may lag the chains.`;
}

function failedLabel(count: number): string {
  return `${count} ${count === 1 ? 'network' : 'networks'} left out`;
}

/** Warning pills for the header, before the count facts. */
export function reviewerStatusFacts({
  failed,
  loaded,
  sampled,
  stale,
  staleSeconds,
}: StatusInput): PageFact[] {
  if (!loaded) return [];

  const facts: PageFact[] = [];

  if (stale) {
    facts.push({
      value: 'Index stale',
      label: staleSeconds < 60 ? 'not caught up' : `${formatDuration(staleSeconds)} ago`,
      tone: 'warn',
      hint: staleNote(staleSeconds),
    });
  }

  if (sampled) {
    facts.push({
      value: 'Live sample',
      label: 'index unavailable',
      tone: 'warn',
      hint: 'The index is unavailable; this is a live sample of the newest feedback, not the full directory.',
    });
  }

  if (failed.length > 0) {
    const names = failed.map((failure) => failure.chain.name).join(', ');

    facts.push({
      value: 'Partial directory',
      label: failedLabel(failed.length),
      tone: 'warn',
      hint: `Could not load feedback on ${names}; those networks are left out.`,
    });
  }

  return facts;
}

export function reviewerColumns(all: boolean): TableColumn<ReviewerSummary>[] {
  const columns: TableColumn<ReviewerSummary>[] = [
    {
      key: 'reviewer',
      label: 'Reviewer',
      value: (reviewer) => reviewer.address.toLowerCase(),
    },
    { key: 'reviews', label: 'Reviews', numeric: true, value: (reviewer) => reviewer.rows },
    {
      key: 'agents',
      label: 'Agents reviewed',
      numeric: true,
      value: (reviewer) => reviewer.agents,
    },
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
  flagged: number;
  rowCount: number;
  total: number | undefined;
  knownReviewers: number | undefined;
  sampled: boolean;
};

export function reviewerFacts({
  flagged,
  rowCount,
  total,
  knownReviewers,
  sampled,
}: FactsInput): PageFact[] {
  const known = sampled ? (knownReviewers ?? 0) : (total ?? 0);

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
    facts.push({
      value: flagged.toLocaleString(),
      label: sampled ? 'flagged reviewers in sample' : 'flagged reviewers',
      tone: 'warn',
      hint: sampled
        ? 'Flags are calculated for the reviewers in the loaded sample; the full directory is unavailable.'
        : 'Reviewers with at least one flag across the directory.',
    });

  return facts;
}
