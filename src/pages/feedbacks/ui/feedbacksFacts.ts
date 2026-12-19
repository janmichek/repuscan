import type { ChainFailure, FeedbackEvent } from '../../../shared/lib/explorer';
import { chainById, formatDate, formatDuration } from '../../../shared/lib/explorer';
import type { PageFact, TableColumn } from '../../../shared/ui';

type FeedbackFacts = {
  items: FeedbackEvent[];
  loaded: boolean;
  sampled?: boolean | undefined;
  /** Full-history totals from the index; absent on the live sample. */
  total?: number | undefined;
  agents?: number | undefined;
  reviewers?: number | undefined;
};

function uniqueAgents(items: FeedbackEvent[]): number {
  return new Set(items.map((row) => `${row.chainId ?? 0}:${row.tokenId.toString()}`)).size;
}

function uniqueReviewers(items: FeedbackEvent[]): number {
  return new Set(items.map((row) => row.client.toLowerCase())).size;
}

function scopeLabels(sampled: boolean) {
  return {
    rows: sampled ? 'feedback rows loaded' : 'feedback rows',
    agents: sampled ? 'agents in sample' : 'agents rated',
  };
}

function reviewerLabel(count: number, sampled: boolean): string {
  if (sampled) return 'reviewers in sample';

  return count === 1 ? 'reviewer' : 'reviewers';
}

/** Counts only describe the rows on screen when the API predates the totals. */
function pageFacts(items: FeedbackEvent[], agents: number, reviewers: number) {
  return [
    { value: items.length.toLocaleString(), label: 'feedback rows on this page' },
    { value: agents.toLocaleString(), label: 'agents on this page' },
    {
      value: reviewers.toLocaleString(),
      label: reviewers === 1 ? 'reviewer on this page' : 'reviewers on this page',
    },
  ];
}

export function feedbackFacts({
  items,
  loaded,
  sampled = false,
  total,
  agents,
  reviewers,
}: FeedbackFacts) {
  if (!loaded) return [];

  const agentCount = agents ?? uniqueAgents(items);
  const reviewerCount = reviewers ?? uniqueReviewers(items);

  if (total === undefined && !sampled) return pageFacts(items, agentCount, reviewerCount);

  const labels = scopeLabels(sampled);

  return [
    { value: (total ?? items.length).toLocaleString(), label: labels.rows },
    { value: agentCount.toLocaleString(), label: labels.agents },
    { value: reviewerCount.toLocaleString(), label: reviewerLabel(reviewerCount, sampled) },
  ];
}

type StatusInput = {
  failed: ChainFailure[];
  loaded: boolean;
  sampled: boolean;
  stale: boolean;
  staleSeconds: number;
};

/** Warning pills for the header, before the count facts. */
export function feedbackStatusFacts({
  failed,
  loaded,
  sampled,
  stale,
  staleSeconds,
}: StatusInput): PageFact[] {
  if (!loaded) return [];

  const facts: PageFact[] = [];

  if (stale) {
    const age = formatDuration(staleSeconds);

    facts.push({
      value: 'Index stale',
      label: `${age} ago`,
      tone: 'warn',
      hint: `The index last synced ${age} ago; the newest feedback may lag the chains.`,
    });
  }

  if (sampled) {
    facts.push({
      value: 'Live sample',
      label: 'index unavailable',
      tone: 'warn',
      hint: 'The index is unavailable; this is a live sample of the newest feedback, not the full record.',
    });
  }

  if (failed.length > 0) {
    const names = failed.map((failure) => failure.chain.name).join(', ');
    const networks = failed.length === 1 ? 'network' : 'networks';

    facts.push({
      value: 'Partial feed',
      label: `${failed.length} ${networks} left out`,
      tone: 'warn',
      hint: `Could not load feedback on ${names}; those networks are left out.`,
    });
  }

  return facts;
}

export function feedbackNote(since: number | undefined, partial = false): string | undefined {
  // The date only marks where a still-growing window starts; once the read is
  // done it is just the registry's first block, not a cutoff on the data.
  return since && partial ? `Feedback since ${formatDate(since)}.` : undefined;
}

export function feedbackColumns(all: boolean): TableColumn<FeedbackEvent>[] {
  const columns: TableColumn<FeedbackEvent>[] = [];

  if (all) {
    columns.push({
      key: 'network',
      label: 'Network',
      value: (row) => chainById(row.chainId ?? 0)?.shortName ?? '',
    });
  }

  columns.push(
    { key: 'agent', label: 'Agent', value: (row) => row.agentName ?? `Agent #${row.tokenId}` },
    { key: 'reviewer', label: 'Reviewer', value: (row) => row.client.toLowerCase() },
    { key: 'value', label: 'Value', numeric: true, value: (row) => row.value },
    { key: 'tags', label: 'Tags', static: true },
    {
      key: 'text',
      label: 'Text',
      static: true,
      hint: 'The text (or comment) field of the off-chain feedback file',
    },
    { key: 'when', label: 'Received', numeric: true, value: (row) => row.createdAt }
  );

  return columns;
}
