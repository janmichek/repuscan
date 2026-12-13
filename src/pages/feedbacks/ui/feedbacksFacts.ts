import type { FeedbackEvent } from '../../../shared/lib/explorer';
import { chainById, formatDate } from '../../../shared/lib/explorer';
import type { TableColumn } from '../../../shared/ui';

export function feedbackFacts(items: FeedbackEvent[], loaded: boolean, sampled = false) {
  if (!loaded) return [];

  const agentCount = new Set(items.map((row) => `${row.chainId ?? 0}:${row.tokenId.toString()}`))
    .size;

  const reviewerCount = new Set(items.map((row) => row.client.toLowerCase())).size;

  let reviewerLabel = reviewerCount === 1 ? 'reviewer' : 'reviewers';

  if (sampled) reviewerLabel = 'reviewers in sample';

  return [
    {
      value: items.length.toLocaleString(),
      label: sampled ? 'feedback rows loaded' : 'feedback rows',
    },
    { value: agentCount.toLocaleString(), label: sampled ? 'agents in sample' : 'agents rated' },
    {
      value: reviewerCount.toLocaleString(),
      label: reviewerLabel,
    },
  ];
}

export function feedbackNote(since: number | undefined): string | undefined {
  return since ? `Newest rows since ${formatDate(since)}.` : undefined;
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
    { key: 'when', label: 'When', numeric: true, value: (row) => row.createdAt }
  );

  return columns;
}
